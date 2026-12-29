
import mongoose from "mongoose";

import {
  LEADERSHIP_LEVEL_VALUES,
  COAST_COUNTIES,
} from "../constants/leadership.constants.js";

/* ==========================================================
   ENUMS
========================================================== */

export const ANNOUNCEMENT_CATEGORIES = [
  "meeting",
  "decision",
  "activity",
  "minutes",
  "document",
  "general",
];

export const ANNOUNCEMENT_STATUSES = [
  "draft",
  "published",
  "archived",
];

export const ANNOUNCEMENT_PRIORITIES = [
  "normal",
  "high",
  "urgent",
];

/* ==========================================================
   ATTACHMENT SCHEMA
========================================================== */

const announcementAttachmentSchema =
  new mongoose.Schema(
    {
      title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
      },

      fileName: {
        type: String,
        required: true,
        trim: true,
      },

      fileUrl: {
        type: String,
        required: true,
        trim: true,
      },

      fileType: {
        type: String,
        default: "application/octet-stream",
        trim: true,
      },

      fileSize: {
        type: Number,
        default: 0,
        min: 0,
      },

      uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      _id: true,
    }
  );

/* ==========================================================
   CONSTITUENCY AUDIENCE SCHEMA
========================================================== */

const constituencyAudienceSchema =
  new mongoose.Schema(
    {
      county: {
        type: String,
        required: true,
        enum: COAST_COUNTIES,
      },

      constituency: {
        type: String,
        required: true,
        trim: true,
      },
    },
    {
      _id: false,
    }
  );

/* ==========================================================
   WARD AUDIENCE SCHEMA
========================================================== */

const wardAudienceSchema =
  new mongoose.Schema(
    {
      county: {
        type: String,
        required: true,
        enum: COAST_COUNTIES,
      },

      constituency: {
        type: String,
        required: true,
        trim: true,
      },

      ward: {
        type: String,
        required: true,
        trim: true,
      },
    },
    {
      _id: false,
    }
  );

/* ==========================================================
   AUDIENCE SCHEMA
========================================================== */

const announcementAudienceSchema =
  new mongoose.Schema(
    {
      /*
       * Default: every active, member-linked leader.
       */

      allLeaders: {
        type: Boolean,
        default: true,
      },

      /*
       * Optional leadership-level targeting.
       */

      leadershipLevels: {
        type: [
          {
            type: String,
            enum: LEADERSHIP_LEVEL_VALUES,
          },
        ],
        default: [],
      },

      /*
       * Optional county targeting.
       */

      counties: {
        type: [
          {
            type: String,
            enum: COAST_COUNTIES,
          },
        ],
        default: [],
      },

      /*
       * Optional constituency targeting.
       */

      constituencies: {
        type: [
          constituencyAudienceSchema,
        ],
        default: [],
      },

      /*
       * Optional ward targeting.
       */

      wards: {
        type: [
          wardAudienceSchema,
        ],
        default: [],
      },
    },
    {
      _id: false,
    }
  );

/* ==========================================================
   MAIN ANNOUNCEMENT SCHEMA
========================================================== */

const announcementSchema =
  new mongoose.Schema(
    {
      /* ------------------------------------------------------
         CONTENT
      ------------------------------------------------------ */

      title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 200,
      },

      summary: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      content: {
        type: String,
        required: true,
        trim: true,
      },

      category: {
        type: String,
        enum: ANNOUNCEMENT_CATEGORIES,
        default: "general",
        required: true,
        index: true,
      },

      priority: {
        type: String,
        enum: ANNOUNCEMENT_PRIORITIES,
        default: "normal",
        index: true,
      },

      /* ------------------------------------------------------
         PUBLICATION STATUS
      ------------------------------------------------------ */

      status: {
        type: String,
        enum: ANNOUNCEMENT_STATUSES,
        default: "draft",
        index: true,
      },

      publishedAt: {
        type: Date,
        default: null,
        index: true,
      },

      expiresAt: {
        type: Date,
        default: null,
      },

      archivedAt: {
        type: Date,
        default: null,
      },

      /* ------------------------------------------------------
         AUDIENCE
      ------------------------------------------------------ */

      audience: {
        type: announcementAudienceSchema,
        default: () => ({
          allLeaders: true,
        }),
      },

      /* ------------------------------------------------------
         LINKED MEETING
      ------------------------------------------------------ */

      meeting: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Meeting",
        default: null,
      },

      /* ------------------------------------------------------
         ATTACHMENTS
      ------------------------------------------------------ */

      attachments: {
        type: [
          announcementAttachmentSchema,
        ],
        default: [],
      },

      /* ------------------------------------------------------
         DISPLAY OPTIONS
      ------------------------------------------------------ */

      isPinned: {
        type: Boolean,
        default: false,
        index: true,
      },

      /* ------------------------------------------------------
         PUBLISHER
      ------------------------------------------------------ */

      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      publishedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      archivedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      /* ------------------------------------------------------
         SOFT DELETION
      ------------------------------------------------------ */

      deletedAt: {
        type: Date,
        default: null,
        index: true,
      },
    },
    {
      timestamps: true,
      versionKey: false,
    }
  );

/* ==========================================================
   VALIDATION
========================================================== */

announcementSchema.pre(
  "validate",
  function () {
    const audience =
      this.audience;

    if (!audience) {
      return;
    }

    /*
     * When allLeaders is true,
     * targeting filters are unnecessary.
     */

    if (audience.allLeaders) {
      return;
    }

    const hasTargeting =
      audience.leadershipLevels.length > 0 ||
      audience.counties.length > 0 ||
      audience.constituencies.length > 0 ||
      audience.wards.length > 0;

    if (!hasTargeting) {
      this.invalidate(
        "audience",
        "Select at least one audience target or enable all leaders."
      );
    }
  }
);

/* ==========================================================
   INDEXES
========================================================== */

announcementSchema.index({
  status: 1,
  publishedAt: -1,
  deletedAt: 1,
});

announcementSchema.index({
  category: 1,
  status: 1,
  publishedAt: -1,
});

announcementSchema.index({
  isPinned: -1,
  publishedAt: -1,
});

announcementSchema.index({
  createdBy: 1,
  createdAt: -1,
});

/* ==========================================================
   VIRTUALS
========================================================== */

announcementSchema.virtual(
  "isPublished"
).get(function () {
  return (
    this.status === "published" &&
    !this.deletedAt
  );
});

announcementSchema.virtual(
  "isExpired"
).get(function () {
  if (!this.expiresAt) {
    return false;
  }

  return (
    this.expiresAt.getTime() <=
    Date.now()
  );
});

/* ==========================================================
   MODEL
========================================================== */

const Announcement =
  mongoose.model(
    "Announcement",
    announcementSchema
  );

export default Announcement;
