// Runs the language model off the main thread so the notebook stays responsive.
import {WebWorkerMLCEngineHandler} from './vendor/web-llm-0.2.89/web-llm.js';
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = msg => handler.onmessage(msg);
