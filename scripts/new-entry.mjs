import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const kinds = {
  port: { dir: "content/ports", template: "templates/port.json" },
  hans: { dir: "content/hans", template: "templates/hans.json" },
  group: { dir: "content/groups", template: "templates/group.json" },
  device: { dir: "content/devices", template: "templates/device.json" },
};

const [kind, slug] = process.argv.slice(2);
const spec = kinds[kind];

if (!spec || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("用法: npm run catalog:new -- <port|hans|group|device> <slug>");
  console.error("slug 只能用小写字母、数字和连字符，例如 stardew-valley");
  process.exit(1);
}

const target = path.join(root, spec.dir, `${slug}.json`);
if (fs.existsSync(target)) {
  console.error(`已经存在: ${path.relative(root, target)}`);
  process.exit(1);
}

const entry = JSON.parse(fs.readFileSync(path.join(root, spec.template), "utf8"));
entry.slug = slug;
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, `${JSON.stringify(entry, null, 2)}\n`);
console.log(`已创建 ${path.relative(root, target)}`);
console.log("改完后运行 npm run catalog:check");
