// graphql/queries/note.js (create a new file for queries)
import { gql } from '@apollo/client';

export const CREATE_NOTE = gql`
  mutation CreateNote($title: String!, $content: String!) {
    createNote(title: $title, content: $content) {
      id
      title
      content
      createdAt
    }
  }
`;

export const DELETE_NOTE = gql`
  mutation DeleteNote($id: ID!) {
    deleteNote(id: $id) {
      id
      title
    }
  }
`;

export const GET_NOTES = gql`
  query GetNotes {
    notes {
      id
      title
      content
      createdAt
      updatedAt
      user
    }
  }
`;


export const GET_NOTE_BY_ID = gql`
  query GetNoteById($id: ID!) {
    note(id: $id) {
      id
      title
      content
      createdAt
      updatedAt
      user
    }
  }
`;

export const UPDATE_NOTE = gql`
  mutation UpdateNote($id: ID!, $title: String!, $content: String!) {
    updateNote(id: $id, title: $title, content: $content) {
      id
      title
      content
      updatedAt
    }
  }
`;
