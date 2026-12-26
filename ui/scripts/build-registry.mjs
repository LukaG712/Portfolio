import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const baseLibDir = path.join(rootDir, "src", "base-lib");
const componentsDir = path.join(baseLibDir, "components");
const outDir = path.join(rootDir, "public", "r");

const BASE_REGISTRY_URL = "https://gosseye.dev/ui/r";

function toKebabCase(name) {
  return name
    .replace(/\.tsx?$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

function detectDependencies(source) {
  const deps = [];
  if (source.includes("@base-ui/react")) deps.push("@base-ui/react");
  if (source.includes("lucide-react")) deps.push("lucide-react");
  if (source.includes("class-variance-authority")) {
    deps.push("class-variance-authority");
  }
  return deps;
}

fs.mkdirSync(outDir, { recursive: true });

// 1. Emit utils.json from src/base-lib/cn.ts
const cnSource = fs.readFileSync(path.join(baseLibDir, "cn.ts"), "utf8");
const utilsItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "utils",
  type: "registry:lib",
  title: "cn utility",
  description: "Class merging utility built on clsx and tailwind-merge.",
  dependencies: ["clsx", "tailwind-merge"],
  files: [
    {
      path: "lib/utils.ts",
      type: "registry:lib",
      content: cnSource
    }
  ]
};
fs.writeFileSync(
  path.join(outDir, "utils.json"),
  JSON.stringify(utilsItem, null, 2) + "\n",
  "utf8"
);

// 2. Emit one JSON file per component in src/base-lib/components/
const componentFiles = fs
  .readdirSync(componentsDir)
  .filter((file) => file.endsWith(".tsx"))
  .sort();

const registryItems = [
  {
    name: "utils",
    type: "registry:lib",
    title: utilsItem.title,
    description: utilsItem.description
  }
];

for (const file of componentFiles) {
  const rawSource = fs.readFileSync(path.join(componentsDir, file), "utf8");
  const consumerSource = rawSource.replace(
    /from\s+["']\.\.\/cn["']/g,
    'from "@/lib/utils"'
  );
  const name = toKebabCase(file);
  const title = file.replace(/\.tsx$/, "");
  const dependencies = detectDependencies(rawSource);

  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title,
    description: `${title} component powered by Base UI and Tailwind CSS.`,
    dependencies,
    registryDependencies: [`${BASE_REGISTRY_URL}/utils.json`],
    files: [
      {
        path: `components/gosseye/${file}`,
        type: "registry:ui",
        content: consumerSource
      }
    ]
  };

  fs.writeFileSync(
    path.join(outDir, `${name}.json`),
    JSON.stringify(item, null, 2) + "\n",
    "utf8"
  );

  registryItems.push({
    name,
    type: "registry:ui",
    title,
    description: item.description,
    dependencies
  });
}

// 3. Emit top-level registry.json index
const registryIndex = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "@gosseye/ui-base",
  homepage: "https://gosseye.dev/ui/?lib=base",
  items: registryItems
};

fs.writeFileSync(
  path.join(outDir, "registry.json"),
  JSON.stringify(registryIndex, null, 2) + "\n",
  "utf8"
);

console.log(
  `Generated shadcn registry in public/r/: ${registryItems.length} items (1 utils + ${componentFiles.length} components).`
);
