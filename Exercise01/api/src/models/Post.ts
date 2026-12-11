import { model, Schema } from 'mongoose';

const PostSchema = new Schema({
  authorUid: { type: String, required: true, index: true, maxlength: 128 },
  username: { type: String, required: true, maxlength: 80 },
  caption: { type: String, required: true, minlength: 8, maxlength: 500 },
  mediaUrl: { type: String, required: true, maxlength: 2048 },
  mediaPublicId: { type: String, required: true, maxlength: 255, unique: true },
}, { timestamps: true, strict: 'throw' });
PostSchema.index({ createdAt: -1 });

export const Post = model('Post', PostSchema);
