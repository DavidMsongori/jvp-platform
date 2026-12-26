import mongoose from "mongoose";

const contestantSchema = new mongoose.Schema(
  {
    // Optional link to the contestant's JVP membership record.
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      default: null,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    position: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },

    county: {
      type: String,
      trim: true,
      enum: [
        "Mombasa",
        "Kwale",
        "Kilifi",
        "Tana River",
        "Lamu",
        "Taita Taveta",
      ],
      default: undefined,
    },

    profilePhoto: {
      type: String,
      trim: true,
      default: "",
    },

    profilePhotoPublicId: {
  type: String,
  trim: true,
  default: "",
},

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const awardCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    icon: {
      type: String,
      trim: true,
      default: "🏆",
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["draft", "active", "inactive"],
      default: "draft",
    },

    contestants: {
      type: [contestantSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const awardSchema = new mongoose.Schema(
  {
    year: {
      type: Number,
      required: true,
      min: 2020,
      max: 2100,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      default: "JVP Awards and Recognition",
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
      index: true,
    },

    voting: {
      enabled: {
        type: Boolean,
        default: false,
      },

      opensAt: {
        type: Date,
        default: null,
      },

      closesAt: {
        type: Date,
        default: null,
      },

      resultsPublished: {
        type: Boolean,
        default: false,
      },
    },

    categories: {
      type: [awardCategorySchema],
      default: [],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);


awardSchema.pre("validate", function () {
  const opensAt = this.voting?.opensAt;
  const closesAt = this.voting?.closesAt;

  if (opensAt && closesAt && closesAt <= opensAt) {
    this.invalidate(
      "voting.closesAt",
      "Voting must close after it opens."
    );
  }

  const categoryNames = new Set();

  for (const category of this.categories || []) {
    if (!category.name?.trim()) {
      category.invalidate(
        "name",
        "Category name is required."
      );
      continue;
    }

    const normalizedCategoryName = category.name
      .trim()
      .toLowerCase();

    if (categoryNames.has(normalizedCategoryName)) {
      category.invalidate(
        "name",
        "An award category with this name already exists."
      );
    }

    categoryNames.add(normalizedCategoryName);

    const contestantNames = new Set();
    const contestantMembers = new Set();

    for (const contestant of category.contestants || []) {
      const normalizedName = contestant.fullName
        ?.trim()
        .toLowerCase();

      if (normalizedName) {
        if (contestantNames.has(normalizedName)) {
          contestant.invalidate(
            "fullName",
            "This contestant has already been added to this category."
          );
        }

        contestantNames.add(normalizedName);
      }

      if (contestant.member) {
        const memberId = contestant.member.toString();

        if (contestantMembers.has(memberId)) {
          contestant.invalidate(
            "member",
            "This member has already been added to this category."
          );
        }

        contestantMembers.add(memberId);
      }
    }
  }
});

awardSchema.index({ status: 1, year: -1 });

const Award =
  mongoose.models.Award ||
  mongoose.model("Award", awardSchema);

export default Award;