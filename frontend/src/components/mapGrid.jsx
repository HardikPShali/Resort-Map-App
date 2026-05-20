export default function MapGrid({ grid, cabanas, onSelect }) {
  return (
    <div className="grid">
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const cabana = cabanas.find(
            cb => cb.row === r && cb.col === c
          );

          return (
            <div
              key={`${r}-${c}`}
              className={`cell ${cabana?.status || ""}`}
              onClick={() => cabana && onSelect(cabana)}
            >
              {cell}
            </div>
          );
        })
      )}
    </div>
  );
}