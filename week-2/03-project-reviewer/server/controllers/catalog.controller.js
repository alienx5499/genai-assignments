export const createCatalogController = (catalog) => ({
  createRubric: async (req, res) => res.status(201).json(await catalog.createRubric(req.body)),
  listRubrics: async (req, res) => res.json(await catalog.listRubrics()),
  createSubmission: async (req, res) => res.status(201).json(await catalog.createSubmission(req.body)),
  listSubmissions: async (req, res) => res.json(await catalog.listSubmissions()),
});
