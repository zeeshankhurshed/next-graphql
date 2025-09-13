'use client';

import React from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_NOTES } from '@/graphql/mutaion/note';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const ViewNote = () => {
  const { data, loading, error } = useQuery(GET_NOTES);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error.message}</p>;

  return (
    <div className="flex min-h-screen flex-col items-center justify-start gap-6 bg-gray-50 p-6 mt-10">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">View Notes</h2>

      {data?.notes?.length > 0 ? (
        <div className="flex justify-between items-start flex-wrap  gap-4">
          {data.notes.map((note) => (
            <Link href={`/viewNote/${note.id}`} key={note.id} className="no-underline">
              <Card className="border-gray-200 w-72 h-44 overflow-hidden hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <CardTitle className="text-xl truncate">{note.title}</CardTitle>
                  <CardDescription className="text-sm">
                    Created: {new Date(note.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-y-auto h-36">
                  <p className="text-gray-700">{note.content}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <p>No notes found</p>
      )}
    </div>
  );
};

export default ViewNote;
