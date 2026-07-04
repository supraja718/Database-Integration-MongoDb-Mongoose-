import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Task text is required'],
      trim: true,
      minlength: [3, 'Task text must be at least 3 characters'],
      maxlength: [255, 'Task text cannot exceed 255 characters']
    },
    completed: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    lastModified: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: { createdAt: false, updatedAt: 'lastModified' }
  }
);

taskSchema.index({ text: 'text' });
taskSchema.index({ completed: 1, lastModified: -1 });

taskSchema.pre('save', function (next) {
  if (this.isModified()) {
    this.lastModified = new Date();
  }
  next();
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
