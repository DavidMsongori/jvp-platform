
import mongoose from "mongoose";

const awardVoteSchema = new mongoose.Schema(
  {
    award: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Award",
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    contestant: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    voter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    castAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// One member can vote only once in each category of an award.
awardVoteSchema.index(
  { award: 1, category: 1, voter: 1 },
  { unique: true }
);

// Efficient results counting.
awardVoteSchema.index(
  { award: 1, category: 1, contestant: 1 }
);

// Member voting history.
awardVoteSchema.index(
  { voter: 1, award: 1, castAt: -1 }
);

const AwardVote =
  mongoose.models.AwardVote ||
  mongoose.model("AwardVote", awardVoteSchema);

export default AwardVote;
