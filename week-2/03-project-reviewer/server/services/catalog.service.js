import { NotFoundError } from "../errors.js";
import { validateRubric, validateSubmission } from "../domain/validation.js";

export function createCatalogService({ rubrics, submissions }) {
  return {
    createRubric: (input) => rubrics.create(validateRubric(input)),
    listRubrics: () => rubrics.list(),
    async createSubmission(input) {
      const data = validateSubmission(input);
      if (!(await rubrics.findById(data.rubricId))) throw new NotFoundError("Rubric not found");
      return submissions.create(data);
    },
    listSubmissions: () => submissions.list(),
  };
}
