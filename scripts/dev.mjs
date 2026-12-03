// Lance `next dev` sur le premier port réellement libre à partir de 3000.
//
// Next ne détecte un port occupé que sur l'interface qu'il écoute : un autre
// projet lancé sur [::1]:3000 (IPv6) passe inaperçu, Next démarre sur
// 0.0.0.0:3000, et `localhost:3000` ouvre l'autre projet dans le navigateur.
// On vérifie donc le port en IPv4 et en IPv6 avant de lancer Next.
import { spawn } from 'node:child_process';
import net from 'node:net';

/** Vrai si quelque chose répond sur ce port, à cette adresse. */
function answers(host, port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    socket.setTimeout(500);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => resolve(false));
  });
}

async function isFree(port) {
  const taken = await Promise.all([answers('127.0.0.1', port), answers('::1', port)]);
  return !taken.some(Boolean);
}

let port = 3000;
while (!(await isFree(port))) {
  console.log(`Port ${port} déjà utilisé par un autre projet, essai du suivant…`);
  port += 1;
}

const child = spawn('npx', ['next', 'dev', '-p', String(port), ...process.argv.slice(2)], {
  stdio: 'inherit',
});
child.on('exit', (code) => process.exit(code ?? 0));
