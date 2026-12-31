/** Repères sous une rangée de cartes à faire glisser (`commun.js` allume celui de la carte visible) ; téléphone seulement. */
export function Pastilles({ nombre }: { nombre: number }) {
  return (
    <div className="pastilles" aria-hidden="true">
      {Array.from({ length: nombre }, (_, i) => (
        <i key={i} className={i === 0 ? 'on' : undefined} />
      ))}
    </div>
  );
}
