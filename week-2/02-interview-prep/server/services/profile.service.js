import { NotFoundError } from "../errors.js";
import { parseObjectId, parseProfileInput } from "../domain/validation.js";

export function createProfileService({ repos }) {
  const get = async (id) => {
    const profile = await repos.profiles.findById(id);
    if (!profile) throw new NotFoundError("Profile not found");
    return profile;
  };
  return {
    get,
    create: (body) => repos.profiles.create(parseProfileInput(body)),
    list: () => repos.profiles.list(),
    async listReviews(id) {
      await get(parseObjectId(id));
      return repos.reviews.listByProfile(id);
    },
  };
}
