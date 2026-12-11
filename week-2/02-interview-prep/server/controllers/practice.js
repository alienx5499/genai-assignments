export const practiceController = (service) => ({
  generate: async (req, res) => res.status(201).json(await service.generate(req.body)),
  review: async (req, res) => res.status(201).json(await service.review(req.body)),
});
