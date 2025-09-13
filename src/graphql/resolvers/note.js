// src/graphql/resolvers/note.js
import Note from "../../models/Note.js";

export const noteResolvers = {
 Query: {
    notes: async (_parent, _args, ctx) => {
      if (!ctx.user) throw new Error("Not authenticated");
      return await Note.find({ user: ctx.user.id }); // ✅ Changed from 'author' to 'user'
    },
    note: async (_parent, { id }, ctx) => {
      if (!ctx.user) throw new Error("Not authenticated");
      const note = await Note.findById(id);
      if (!note) throw new Error("Note not found");
      if (note.user.toString() !== ctx.user.id) // ✅ Changed from 'author' to 'user'
        throw new Error("Not authorized");
      return note;
    },
  },


  Mutation: {
  createNote: async (_, { title, content }, context) => {
    if (!context.user) {
      throw new Error("Not authenticated");
    }

    try {
      const note = await Note.create({
        title,
        content,
        user: context.user.id, // ✅ attach logged in user
      });

      return {
        id: note._id.toString(),
        title: note.title,
        content: note.content,
        user: note.user.toString(),
        createdAt: note.createdAt.toISOString(),
        updatedAt: note.updatedAt.toISOString(),
      };
    } catch (error) {
      throw new Error("Failed to create note: " + error.message);
    }
  },

updateNote: async (_parent, { id, title, content }, ctx) => {
  if (!ctx.user) throw new Error("Not authenticated");
  
  const note = await Note.findById(id);
  if (!note) throw new Error("Note not found");
  
  // ✅ Changed from 'author' to 'user' to match your model
  if (note.user.toString() !== ctx.user.id)
    throw new Error("Not authorized");

  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  
  note.updatedAt = new Date(); // ✅ Ensure updatedAt is set
  await note.save();
  
  return note;
},

 
    deleteNote: async (_, { id }, context) => {
      if (!context.user) throw new Error('Not authenticated');

      try {
        // Convert id to ObjectId if necessary
        const note = await Note.findById(id);
        if (!note) throw new Error('Note not found');

        // Optional: check if the user owns this note
        if (note.user.toString() !== context.user.id) {
          throw new Error('Not authorized to delete this note');
        }

        await note.deleteOne();
        return note; // return deleted note
      } catch (err) {
        throw new Error(err.message);
      }
    },
  },
};

 