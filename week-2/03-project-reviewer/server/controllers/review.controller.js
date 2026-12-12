export const createReviewController = (reviews) => ({
  generate: async (req, res) => res.status(201).json(await reviews.generateDraft(req.params.id)),
  list: async (req, res) => res.json(await reviews.listForSubmission(req.params.id)),
  approve: async (req, res) => res.json(await reviews.approve(req.params.id, req.body?.finalFeedback)),
});
