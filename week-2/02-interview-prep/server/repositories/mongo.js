import InterviewProfile from "../models/InterviewProfile.js";
import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";

const create = (Model) => async (data) => (await Model.create(data)).toObject();

export const mongoRepos = {
  profiles: {
    create: create(InterviewProfile),
    list: () => InterviewProfile.find().sort({ createdAt: -1 }).lean(),
    findById: (id) => InterviewProfile.findById(id).lean(),
  },
  practiceSets: { create: create(PracticeSet) },
  reviews: {
    create: create(AnswerReview),
    listByProfile: (profileId) => AnswerReview.find({ profileId }).sort({ createdAt: -1 }).lean(),
  },
};
