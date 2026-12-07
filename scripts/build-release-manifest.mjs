import { access, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import crypto from "node:crypto";
import path from "node:path";

const root = process.cwd();
const stagingRoot = path.join(root, "release-staging");
const outputRoot = path.join(root, "public", "generated");
const trackedManifest = path.join(root, "release-resources.json");
const hashCachePath = path.join(root, "release-hashes.json");
const archivePath = path.join(root, "release-archive.json");
const HASH_CACHE_VERSION = 1;
const useHashCache = process.env.XU_RELEASE_NO_CACHE !== "1";
const allowEmpty = process.env.XU_ALLOW_EMPTY === "1";
const slash = (value) => value.split(path.sep).join("/");
const natural = new Intl.Collator("zh-CN", { numeric: true, sensitivity: "base" });
const ignored = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);
const previewTypes = new Set(["pdf", "txt", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "png", "jpg", "jpeg", "webp", "gif", "svg"]);

async function exists(file) {
  try { await access(file); return true; } catch { return false; }
}

async function readJson(file) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return null; }
}

async function walk(directory) {
  if (!await exists(directory)) return [];
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (ignored.has(entry.name) || entry.name.startsWith(".")) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

async function sha256(file) {
  const hash = crypto.createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}

function assetName(relative, digest, previous) {
  if (previous?.uploaded === true && previous.sha256 === digest && /^[A-Za-z0-9._-]+$/.test(previous.assetName || "")) {
    return previous.assetName;
  }
  const extension = path.extname(relative).slice(1).toLowerCase();
  if (!/^[a-z0-9]{1,10}$/.test(extension)) throw new Error(`附件扩展名不符合发布规则：${relative}`);
  const pathHash = crypto.createHash("sha256").update(relative).digest("hex").slice(0, 16);
  return `xu-${pathHash}-${digest.slice(0, 16)}.${extension}`;
}

function urlFor(base, name) {
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/${name.split("/").map(encodeURIComponent).join("/")}`;
}

function insertTree(rootNode, item) {
  let node = rootNode;
  const segments = item.path.split("/");
  segments.forEach((segment, index) => {
    const isFile = index === segments.length - 1;
    node.children ||= [];
    let child = node.children.find((entry) => entry.name === segment);
    if (!child) {
      child = { name: segment, type: isFile ? "file" : "folder", ...(isFile ? { resourceId: item.id } : {}) };
      node.children.push(child);
    }
    node = child;
  });
}

const stagingExists = await exists(stagingRoot);
const previousManifest = await readJson(trackedManifest);

await mkdir(outputRoot, { recursive: true });

if (!stagingExists && previousManifest) {
  await writeFile(path.join(outputRoot, "release-resources.json"), JSON.stringify(previousManifest, null, 2));
  console.log("部署环境没有 release-staging，已使用仓库中提交的 release-resources.json。");
  process.exit(0);
}

await mkdir(stagingRoot, { recursive: true });
const base = process.env.XU_RELEASE_BASE_URL || previousManifest?.releaseBaseUrl || "";
const mirrorBase = process.env.XU_RELEASE_MIRROR_BASE_URL || previousManifest?.mirrorBaseUrl || "";
const previousFiles = new Map((previousManifest?.files || []).map((file) => [file.path, file]));

const cachedHashes = useHashCache ? await readJson(hashCachePath) : null;
const previousHashes = cachedHashes?.version === HASH_CACHE_VERSION && cachedHashes.entries && typeof cachedHashes.entries === "object"
  ? cachedHashes.entries
  : {};
const nextHashes = {};
let reusedHashes = 0;

const files = [];
const assetDigests = new Map();
for (const file of await walk(stagingRoot)) {
  const relative = slash(path.relative(stagingRoot, file));
  const extension = path.extname(relative).slice(1).toLowerCase();
  const fileStat = await stat(file);
  if (fileStat.size === 0) throw new Error(`不能发布 0 字节附件：${relative}`);
  const cached = previousHashes[relative];
  let digest;
  if (cached && cached.size === fileStat.size && cached.mtimeMs === fileStat.mtimeMs && /^[a-f0-9]{64}$/.test(cached.sha256 || "")) {
    digest = cached.sha256;
    reusedHashes += 1;
  } else {
    digest = await sha256(file);
  }
  nextHashes[relative] = { size: fileStat.size, mtimeMs: fileStat.mtimeMs, sha256: digest };
  const previous = previousFiles.get(relative);
  const uploaded = previous?.uploaded === true && previous.sha256 === digest && previousManifest?.releaseBaseUrl === base;
  const asset = assetName(relative, digest, uploaded ? previous : null);
  if (assetDigests.has(asset) && assetDigests.get(asset).digest !== digest) {
    throw new Error(`附件名冲突：${relative} 与 ${assetDigests.get(asset).path}`);
  }
  assetDigests.set(asset, { digest, path: relative });
  const id = `release:${relative}`;
  files.push({
    id,
    path: relative,
    name: path.basename(relative),
    type: extension || "file",
    size: fileStat.size,
    sha256: digest,
    assetName: asset,
    uploaded,
    preview: previewTypes.has(extension),
    url: uploaded ? urlFor(base, asset) : null,
    mirrorUrl: uploaded ? urlFor(mirrorBase, asset) : null
  });
}
files.sort((a, b) => natural.compare(a.path, b.path));

const previousCount = previousManifest?.files?.length || 0;
if (files.length === 0 && previousCount > 0 && !allowEmpty) {
  throw new Error(`release-staging 目录为空，但已提交清单里有 ${previousCount} 个附件，已拒绝用空清单覆盖。确认要清空请设置 XU_ALLOW_EMPTY=1 后重试。`);
}

const tree = { name: "发布附件", type: "folder", children: [] };
files.forEach((file) => insertTree(tree, file));
const manifest = {
  schema: 1,
  generatedAt: new Date().toISOString(),
  source: "release-staging",
  releaseBaseUrl: base || null,
  mirrorBaseUrl: mirrorBase || null,
  note: "大文件由发布脚本上传到 GitHub/Gitee Release；本清单保存目录、哈希、发布标记和下载地址。",
  files,
  tree
};
await writeFile(path.join(outputRoot, "release-resources.json"), JSON.stringify(manifest, null, 2));
await writeFile(trackedManifest, JSON.stringify(manifest, null, 2));

if (useHashCache) {
  await writeFile(hashCachePath, JSON.stringify({
    version: HASH_CACHE_VERSION,
    note: "本地哈希缓存，用于跳过未改动文件；可随时删除，删除后重新计算。",
    generatedAt: manifest.generatedAt,
    entries: nextHashes
  }, null, 2));
}

// 已下架索引：清单不再引用、但 Release 里仍然存在的附件。
// 只写本地文件；记录原始路径便于日后精确找回，不必把全部附件重新下载比对。
const activeAssetNames = new Set(files.map((file) => file.assetName));
const activeByPath = new Map(files.map((file) => [file.path, file]));
const previousArchive = await readJson(archivePath);
const archivedAssets = Array.isArray(previousArchive?.assets) ? previousArchive.assets : [];
const retained = archivedAssets.filter((entry) => entry && entry.assetName && !activeAssetNames.has(entry.assetName));
const knownAssets = new Set(retained.map((entry) => entry.assetName));
const retiredNow = [];
for (const previous of previousManifest?.files || []) {
  if (previous.uploaded !== true || !previous.assetName) continue;
  if (activeAssetNames.has(previous.assetName) || knownAssets.has(previous.assetName)) continue;
  const stillActive = activeByPath.get(previous.path);
  // 同一路径同一内容仍在清单里，只是发布目标变了：附件没有变成孤儿，不记为下架。
  if (stillActive && stillActive.sha256 === previous.sha256) continue;
  knownAssets.add(previous.assetName);
  retiredNow.push({
    path: previous.path,
    assetName: previous.assetName,
    type: previous.type,
    size: previous.size,
    sha256: previous.sha256,
    reason: stillActive ? "replaced" : "deleted",
    retiredAt: manifest.generatedAt
  });
}
const archive = {
  schema: 1,
  note: "本地下架索引：清单已移除但 GitHub Release 仍保留的附件。不提交到仓库；找回文件时按 assetName 直接下载。",
  updatedAt: manifest.generatedAt,
  assets: [...retained, ...retiredNow].sort((a, b) => natural.compare(a.path, b.path))
};
await writeFile(archivePath, JSON.stringify(archive, null, 2));

if (retiredNow.length > 0) {
  console.log(`已下架 ${retiredNow.length} 个附件（原始文件仍在 Release），记录写入 release-archive.json。`);
  if (retiredNow.length > 10) {
    console.warn("警告：本次一次性有较多文件从清单消失，请确认 release-staging 是完整同步而不是部分缺失。");
  }
}

console.log(`Release 清单完成：${files.length} 个附件，已标记发布 ${files.filter((file) => file.uploaded).length} 个；复用哈希缓存 ${reusedHashes} 个，重新计算 ${files.length - reusedHashes} 个。`);
