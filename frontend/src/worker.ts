import { generate } from "./engine";
self.onmessage = ({ data }) => {
  try {
    self.postMessage({ tape: generate(data.name, data.input) });
  } catch (e) {
    self.postMessage({ error: (e as Error).message });
  }
};
