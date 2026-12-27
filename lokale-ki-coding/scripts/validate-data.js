"use strict";

const fs = require("node:fs");
const path = require("node:path");

function validateData(data) {
  const errors = [];
  const seenIds = new Set();
  const allowedCases = new Set(["Code-Chat", "Refactoring", "Repo-Fragen", "Tests", "Agenten"]);
  const text = (value, label) => {
    if (typeof value !== "string" || !value.trim()) errors.push(label + ": Text fehlt.");
  };
  const date = (value, label) => {
    const parsed = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + "T00:00:00Z") : null;
    if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) errors.push(label + ": Datum ungültig.");
  };
  const url = (value, label) => {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:" || !parsed.hostname) throw new Error();
    } catch {
      errors.push(label + ": HTTPS-URL fehlt oder ist ungültig.");
    }
  };
  const strings = (values, label) => {
    if (!Array.isArray(values) || values.length === 0) errors.push(label + ": Liste fehlt.");
    else values.forEach((value, index) => text(value, label + "[" + index + "]"));
  };

  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.models) || data.models.length === 0) {
    throw new Error("schemaVersion 1 und eine nicht leere Modellliste sind erforderlich.");
  }
  date(data.updatedAt, "updatedAt");
  data.models.forEach((model, index) => {
    const label = "Modell " + (index + 1);
    if (!model || typeof model !== "object") {
      errors.push(label + ": Objekt fehlt.");
      return;
    }
    for (const field of ["id", "name", "provider", "profile", "parameters", "quantization", "strengths", "repo", "agents", "toolNote", "offline", "verdict", "limitations"]) text(model[field], label + "." + field);
    if (typeof model.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(model.id) || seenIds.has(model.id)) errors.push(label + ": ID ungültig oder doppelt.");
    seenIds.add(model.id);
    for (const field of ["weightsGb", "ram", "vram", "context", "note"]) text(model.memory?.[field], label + ".memory." + field);
    for (const field of ["languages", "useCases", "tools"]) strings(model[field], label + "." + field);
    if (Array.isArray(model.useCases) && model.useCases.some(value => !allowedCases.has(value))) errors.push(label + ": Unbekanntes Einsatzgebiet.");
    text(model.license?.name, label + ".license.name");
    text(model.license?.note, label + ".license.note");
    url(model.license?.url, label + ".license.url");
    if (model.addedAt !== null) {
      date(model.addedAt, label + ".addedAt");
      if (model.addedAt > data.updatedAt) errors.push(label + ": Aufnahme liegt nach dem Datenstand.");
    }
    date(model.checkedAt, label + ".checkedAt");
    if (model.checkedAt > data.updatedAt) errors.push(label + ": Prüfung liegt nach dem Datenstand.");
    if (!Array.isArray(model.sources) || model.sources.length < 2) errors.push(label + ": Modell- und Paketquellen erforderlich.");
    else model.sources.forEach(source => {
      text(source?.label, label + ".source.label");
      url(source?.url, label + ".source.url");
    });
    if (model.startCommand !== undefined) {
      text(model.startLabel, label + ".startLabel");
      const llamaStart = /^llama-server -hf [A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?::[A-Za-z0-9_.-]+| --hf-file [A-Za-z0-9_.-]+\.gguf) --jinja -c [1-9][0-9]* -ngl [0-9]+$/;
      const llamaLocalSwaStart = /^llama-server -m [A-Za-z0-9_][A-Za-z0-9_.-]*\.gguf --jinja --swa-full -c [1-9][0-9]* -ngl [0-9]+$/;
      const llamaWindowsCpuStart = /^\.\\build\\bin\\Release\\llama-server\.exe -m [A-Za-z0-9_-][A-Za-z0-9_.-]*\.gguf -ngl 0 -fa 1 -nr -c [1-9][0-9]* -np 1 --host 127\.0\.0\.1$/;
      const edge0Start = /^\.\\build\\windows\\bin\\edge0-infer\.exe serve --model \.\\[A-Za-z0-9][A-Za-z0-9_-]*$/;
      const llamaLocalCudaShardStart = /^llama-server -m [A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]*-00001-of-[0-9]{5}\.gguf -ngl [1-9][0-9]* -fa on -c [1-9][0-9]* -np 1 --jinja --host 127\.0\.0\.1 --port [1-9][0-9]{0,4}$/;
      const vllmStart = /^vllm serve [A-Za-z0-9][A-Za-z0-9_.-]*\/[A-Za-z0-9][A-Za-z0-9_.-]* --trust-remote-code --tensor-parallel-size [1-9][0-9]* --max-model-len [1-9][0-9]* --max-num-seqs [1-9][0-9]* --host 127\.0\.0\.1$/;
      const vllmIntellectStart = /^vllm serve PrimeIntellect\/INTELLECT-4 --tensor-parallel-size [1-9][0-9]* --kv-cache-dtype fp8 --tokenizer-mode intellect4 --reasoning-parser intellect4 --tool-call-parser intellect4 --enable-auto-tool-choice --max-model-len [1-9][0-9]* --host 127\.0\.0\.1$/;
      const vllmPackOfPupsStart = /^vllm serve \.\/Pack-of-Pups-bf16 --served-model-name pack-of-pups --hf-overrides '\{"architectures":\["Qwen4ExpForConditionalGeneration"\]\}' --language-model-only --max-model-len [1-9][0-9]* --enable-auto-tool-choice --tool-call-parser qwen3_coder --reasoning-parser qwen3 --host 127\.0\.0\.1$/;
      const puliMlxStart = /^python Puli\/puli_mlx\.py '[^'\r\n]+'$/;
      const doryLlamaStart = "./build/bin/llama-server -m ./NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf --alias dory --host 127.0.0.1 --port 8080 -ngl 999 --ctx-size 4096 --parallel 1 --batch-size 512 --ubatch-size 512 --cache-type-k f16 --cache-type-v f16 --flash-attn on --no-context-shift --jinja --reasoning on --temp 1.0 --top-p 0.95 --top-k 0 --min-p 0 --repeat-penalty 1 --override-kv \"dory2.num_loops=int:2,dory2.recurrent_kv_cache_mode=str:per_loop\"";
      const exactStarts = [doryLlamaStart, "fermion serve neutrino-2", "./build/bin/llama-server -hf Xylolabs/Hy4.1-flash-GGUF:Q4_K_M -c 32768 -np 1 -fitt 4096 --jinja --port 8080"];
      const supportedStarts = [puliMlxStart, llamaStart, llamaLocalSwaStart, llamaWindowsCpuStart, llamaLocalCudaShardStart, edge0Start, vllmStart, vllmIntellectStart, vllmPackOfPupsStart];
      if (model.ollamaCommand !== undefined || typeof model.startCommand !== "string" || !(exactStarts.includes(model.startCommand) || supportedStarts.some(pattern => pattern.test(model.startCommand)))) {
        errors.push(label + ": Lokaler Startbefehl ungültig.");
      }
    } else if (typeof model.ollamaCommand !== "string" || !/^ollama run (?:(?:[a-z0-9][A-Za-z0-9_.-]*\/)?[a-z0-9][A-Za-z0-9_.:-]*|hf\.co\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+:[A-Za-z0-9_.-]+)$/.test(model.ollamaCommand) || model.ollamaCommand.includes("cloud")) errors.push(label + ": Lokaler Ollama-Befehl ungültig.");
  });
  if (errors.length) throw new Error(errors.join("\n"));
  return data;
}

function readData() {
  return validateData(JSON.parse(fs.readFileSync(path.resolve(__dirname, "../data/models.json"), "utf8")));
}

module.exports = { validateData, readData };

if (require.main === module) {
  try {
    const data = readData();
    console.log("Datenprüfung erfolgreich: " + data.models.length + " Modelle, Stand " + data.updatedAt + ".");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
