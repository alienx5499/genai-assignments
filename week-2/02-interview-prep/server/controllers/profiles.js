export const profilesController = (service) => ({
  create: async (req, res) => res.status(201).json(await service.create(req.body)),
  list: async (req, res) => res.json(await service.list()),
  reviews: async (req, res) => res.json(await service.listReviews(req.params.id)),
});
