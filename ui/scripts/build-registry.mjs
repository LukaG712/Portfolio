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
  if (source.includes("@tanstack/react-table")) deps.push("@tanstack/react-table");
  if (source.includes('"cmdk"') || source.includes("'cmdk'")) deps.push("cmdk");
  if (source.includes("react-day-picker")) deps.push("react-day-picker");
  if (source.includes("lucide-react")) deps.push("lucide-react");
  if (source.includes("class-variance-authority")) {
    deps.push("class-variance-authority");
  }
  return deps;
}

fs.mkdirSync(outDir, { recursive: true });
for (const existing of fs.readdirSync(outDir)) {
  if (existing.endsWith(".json")) {
    fs.unlinkSync(path.join(outDir, existing));
  }
}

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

// 1b. Emit theme.json from src/lib/tokens.css + src/base-lib/base-theme.css
const tokensSource = fs.readFileSync(
  path.join(rootDir, "src", "lib", "tokens.css"),
  "utf8"
);
const baseThemeSource = fs.readFileSync(
  path.join(baseLibDir, "base-theme.css"),
  "utf8"
);
const themeItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "theme",
  type: "registry:style",
  title: "gosseye/ui Theme Tokens",
  description:
    "Dark/light monochrome --ui-* CSS variables and Tailwind v4 @theme inline mapping.",
  files: [
    {
      path: "styles/gosseye-tokens.css",
      type: "registry:style",
      content: `${tokensSource}\n${baseThemeSource}`
    }
  ]
};
fs.writeFileSync(
  path.join(outDir, "theme.json"),
  JSON.stringify(themeItem, null, 2) + "\n",
  "utf8"
);

// 2. Emit one JSON file per component in src/base-lib/components/
const componentFiles = fs
  .readdirSync(componentsDir)
  .filter((file) => file.endsWith(".tsx"))
  .sort();

const registryItems = [
  {
    name: "theme",
    type: "registry:style",
    title: themeItem.title,
    description: themeItem.description
  },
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
  `Generated shadcn registry in public/r/: ${registryItems.length} items (theme + utils + ${componentFiles.length} components).`
);

// 4. Emit @gosseye/board second library registry in public/r/board/
const boardLibDir = path.join(rootDir, "src", "board-lib");
const boardComponentsDir = path.join(boardLibDir, "components");
const boardOutDir = path.join(outDir, "board");

if (fs.existsSync(boardComponentsDir)) {
  fs.mkdirSync(boardOutDir, { recursive: true });
  for (const existing of fs.readdirSync(boardOutDir)) {
    if (existing.endsWith(".json")) {
      fs.unlinkSync(path.join(boardOutDir, existing));
    }
  }

  fs.writeFileSync(path.join(boardOutDir, "utils.json"), JSON.stringify(utilsItem, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(boardOutDir, "theme.json"), JSON.stringify(themeItem, null, 2) + "\n", "utf8");

  const boardFiles = fs
    .readdirSync(boardComponentsDir)
    .filter((file) => file.endsWith(".tsx"))
    .sort();

  const boardRegistryItems = [
    { name: "theme", type: "registry:style", title: themeItem.title, description: themeItem.description },
    { name: "utils", type: "registry:lib", title: utilsItem.title, description: utilsItem.description }
  ];

  for (const file of boardFiles) {
    const rawSource = fs.readFileSync(path.join(boardComponentsDir, file), "utf8");
    const consumerSource = rawSource.replace(/from\s+["']\.\.\/cn["']/g, 'from "@/lib/utils"');
    const name = toKebabCase(file);
    const title = file.replace(/\.tsx$/, "");
    const dependencies = detectDependencies(rawSource);

    const item = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name,
      type: "registry:ui",
      title,
      description: `${title} component from @gosseye/board (Board UI).`,
      dependencies,
      registryDependencies: [`${BASE_REGISTRY_URL}/board/utils.json`],
      files: [{ path: `components/board/${file}`, type: "registry:ui", content: consumerSource }]
    };

    fs.writeFileSync(path.join(boardOutDir, `${name}.json`), JSON.stringify(item, null, 2) + "\n", "utf8");
    boardRegistryItems.push({ name, type: "registry:ui", title, description: item.description, dependencies });
  }

  const boardIndex = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "@gosseye/board",
    homepage: "https://gosseye.dev/ui/?lib=board",
    items: boardRegistryItems
  };

  fs.writeFileSync(path.join(boardOutDir, "registry.json"), JSON.stringify(boardIndex, null, 2) + "\n", "utf8");
  console.log(
    `Generated Board UI registry in public/r/board/: ${boardRegistryItems.length} items (theme + utils + ${boardFiles.length} components).`
  );
}
