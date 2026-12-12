import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";

const lean = (q) => q.lean();

export function createMongoRepos() {
  return {
    rubrics: {
      create: async (data) => (await Rubric.create(data)).toObject(),
      findById: (id) => lean(Rubric.findById(id)),
      list: () => lean(Rubric.find().sort({ createdAt: -1 })),
    },
    submissions: {
      create: async (data) => (await Submission.create(data)).toObject(),
      findById: (id) => lean(Submission.findById(id)),
      list: () => lean(Submission.find().sort({ createdAt: -1 })),
      markReviewed: (id) => Submission.updateOne({ _id: id }, { status: "reviewed" }),
    },
    reviews: {
      create: async (data) => (await Review.create(data)).toObject(),
      findById: (id) => lean(Review.findById(id)),
      listBySubmission: (submissionId) => lean(Review.find({ submissionId }).sort({ createdAt: 1 })),
      // Conditional on status so two simultaneous approvals cannot both win.
      approve: (id, changes) =>
        lean(Review.findOneAndUpdate({ _id: id, status: "draft" }, changes, { new: true })),
    },
  };
}
