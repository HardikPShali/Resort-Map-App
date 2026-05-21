const { spawn, spawnSync } = require("node:child_process");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const options = readOptions(process.argv.slice(2));
const mapPath = resolveFromRoot(options.map || "backend/map.ascii");
const bookingsPath = resolveFromRoot(options.bookings || "backend/bookings.json");

install("backend");
install("frontend");

const backend = spawn(
  npm,
  ["start", "--", "--map", mapPath, "--bookings", bookingsPath],
  {
    cwd: path.join(rootDir, "backend"),
    stdio: "inherit"
  }
);

const frontend = spawn(npm, ["run", "dev"], {
  cwd: path.join(rootDir, "frontend"),
  stdio: "inherit"
});

function shutdown() {
  backend.kill();
  frontend.kill();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
backend.on("exit", code => process.exit(code || 0));
frontend.on("exit", code => process.exit(code || 0));

function install(project) {
  const result = spawnSync(npm, ["install"], {
    cwd: path.join(rootDir, project),
    stdio: "inherit"
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function readOptions(args) {
  const parsed = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg !== "--map" && arg !== "--bookings") {
      fail(`Unknown argument: ${arg}`);
    }

    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      fail(`${arg} requires a file path`);
    }

    parsed[arg.slice(2)] = value;
    index += 1;
  }

  return parsed;
}

function resolveFromRoot(filePath) {
  return path.isAbsolute(filePath) ? filePath : path.join(rootDir, filePath);
}

function fail(message) {
  console.error(message);
  console.error("Usage: npm start -- [--map path-to-map] [--bookings path-to-bookings]");
  process.exit(1);
}
