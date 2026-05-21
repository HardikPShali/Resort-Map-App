const TILE_IMAGES = {
  W: "cabana",
  "#": "arrowCrossing",
  p: "pool",
  ".": "parchmentBasic",
  c: "houseChimney"
};

export default function MapGrid({ grid, cabanas, onSelect }) {
  const cabanaByPosition = new Map(
    cabanas.map(cabana => [`${cabana.row}:${cabana.col}`, cabana])
  );

  return (
    <div className="map" aria-label="Resort map">
      {grid.map((row, rowIndex) => (
        <div className="row" key={rowIndex}>
          {row.map((tile, colIndex) => {
            const cabana = cabanaByPosition.get(`${rowIndex}:${colIndex}`);
            const image = TILE_IMAGES[tile] || "parchmentBasic";

            return (
              <button
                aria-label={cabana ? `${cabana.id} ${cabana.status}` : tileName(tile)}
                className={`tile ${cabana ? `is-${cabana.status}` : ""}`}
                key={`${rowIndex}-${colIndex}`}
                onClick={() => cabana && onSelect(cabana)}
                type="button"
              >
                <img alt="" src={`/assets/${image}.png`} />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function tileName(tile) {
  if (tile === "#") return "path";
  if (tile === "p") return "pool";
  if (tile === "c") return "chalet";
  return "ground";
}
