
import mongoose from "mongoose";

/* ==========================================================
   ANNOUNCEMENT READ SCHEMA
========================================================== */

const announcementReadSchema =
  new mongoose.Schema(
    {
      /* ------------------------------------------------------
         ANNOUNCEMENT
      ------------------------------------------------------ */

      announcement: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Announcement",
        required: true,
        index: true,
      },

      /* ------------------------------------------------------
         USER
      ------------------------------------------------------ */

      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      /* ------------------------------------------------------
         LEADERSHIP RECORD
      ------------------------------------------------------ */

      leader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Leader",
        required: true,
        index: true,
      },

      /* ------------------------------------------------------
         READ TIMESTAMP
      ------------------------------------------------------ */

      readAt: {
        type: Date,
        default: Date.now,
        required: true,
      },

      /* ------------------------------------------------------
         OPTIONAL ACCESS INFORMATION
      ------------------------------------------------------ */

      lastViewedAt: {
        type: Date,
        default: Date.now,
      },

      viewCount: {
        type: Number,
        default: 1,
        min: 1,
      },
    },
    {
      timestamps: true,
      versionKey: false,
    }
  );

/* ==========================================================
   UNIQUE READ RECORD
========================================================== */

/*
 * One read record per announcement and user.
 *
 * A user who holds multiple active leadership
 * records should still count as one reader.
 */

announcementReadSchema.index(
  {
    announcement: 1,
    user: 1,
  },
  {
    unique: true,
  }
);

/* ==========================================================
   REPORTING INDEXES
========================================================== */

announcementReadSchema.index({
  announcement: 1,
  readAt: -1,
});

announcementReadSchema.index({
  user: 1,
  readAt: -1,
});

announcementReadSchema.index({
  leader: 1,
  readAt: -1,
});

/* ==========================================================
   MODEL
========================================================== */

const AnnouncementRead =
  mongoose.model(
    "AnnouncementRead",
    announcementReadSchema
  );

export default AnnouncementRead;
