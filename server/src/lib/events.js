// Lets one module react to what happens in another without either importing the other:
// posts announces "post.liked", and notifications listens for it.
const handlers = new Map();

export function subscribe(event, handler) {
  handlers.set(event, [...(handlers.get(event) ?? []), handler]);
}

// Waits for the handlers, so e.g. a like and a quick unlike are handled in order.
// A failing handler is logged and never breaks the action that triggered it.
export async function publish(event, payload) {
  for (const handler of handlers.get(event) ?? []) {
    try {
      await handler(payload);
    } catch (err) {
      console.error(`[events] ${event} handler failed:`, err);
    }
  }
}
