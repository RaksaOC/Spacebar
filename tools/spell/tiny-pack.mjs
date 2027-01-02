/* Makes public/viewers/tiny (29 MB) for viewers/tiny.js: node tools/spell/tiny-pack.mjs <folder with the model's files> <folder of onnxruntime-web>
   The model: https://huggingface.co/visheratin/t5-efficient-tiny-grammar-correction (encoder_model_quant.onnx, init_decoder_quant.onnx, tokenizer.json) */
import fs from "node:fs"; import path from "node:path"; import { gzipSync } from "node:zlib";
const [model, ort] = process.argv.slice(2), to = path.join(import.meta.dirname, "../../public/viewers/tiny"); fs.mkdirSync(to, { recursive: true });
const put = (name, data) => { const z = gzipSync(data, { level: 9 }); fs.writeFileSync(path.join(to, name + ".packed"), z); console.log(name, (data.length / 1e6).toFixed(1), "MB ->", (z.length / 1e6).toFixed(1), "MB"); };
put("encoder", fs.readFileSync(path.join(model, "encoder_model_quant.onnx"))); put("decoder", fs.readFileSync(path.join(model, "init_decoder_quant.onnx")));
put("words", Buffer.from(JSON.stringify(JSON.parse(fs.readFileSync(path.join(model, "tokenizer.json"))).model.vocab))); put("ort", fs.readFileSync(path.join(ort, "dist/ort-wasm-simd-threaded.wasm")));
