export function createPlanGenerationController(service) {
  return {
    async preview(req, res) {
      res.json(await service.preview(req.body ?? {}));
    },
    async confirm(req, res) {
      const { plan, created } = await service.confirm(req.body ?? {});
      res.status(created ? 201 : 200).json(plan);
    },
  };
}
