/**
 * Gemini-backed AI service.
 *
 * Requests are sent to the local server proxy so browser bundles never contain
 * the Gemini API key.
 */
export { AIService, getAIQuotaPauseUntil } from './gemini';
