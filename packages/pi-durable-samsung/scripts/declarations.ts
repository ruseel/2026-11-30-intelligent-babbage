// Prints exactly what the model sees in the codemode prompt section for these tools.
import { renderToolSample } from "@earendil-works/pi-codemode/declarations";
import { createSamsungTools } from "../src/extension.ts";
import { SamsungService } from "../src/service.ts";
for (const t of createSamsungTools(new SamsungService()))
  console.log(renderToolSample({ name: t.name, description: t.description, inputSchema: t.parameters as never, outputSchema: t.structuredOutputSchema as never }));
