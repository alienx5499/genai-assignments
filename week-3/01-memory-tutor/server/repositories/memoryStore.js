// Store port: history(id) -> [{ role, content }] (empty for unseen ids),
// saveTurn(id, prompt, response), clear(id). All async so a database can replace this.
export function createMemoryStore() {
  const histories = new Map();
  return {
    async history(id) {
      return [...(histories.get(id) ?? [])];
    },
    async saveTurn(id, prompt, response) {
      const turns = histories.get(id) ?? [];
      histories.set(id, [...turns, { role: "user", content: prompt }, { role: "assistant", content: response }]);
    },
    async clear(id) {
      histories.delete(id);
    },
  };
}
