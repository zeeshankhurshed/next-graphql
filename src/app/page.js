'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client/react';
import { GET_NOTES } from '@/graphql/mutaion/note';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const { data, loading, error } = useQuery(GET_NOTES, {
    variables: {},
    fetchPolicy: 'cache-and-network',
    skip: !session, // Skip query if user is not authenticated
  });

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 p-8 mt-16 flex items-center justify-center">
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-50 p-8 mt-16 flex items-center justify-center">
        <p>Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 mt-16">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900">Welcome to Notes App</h1>
        <p className="text-gray-600 mt-2">Create, view, update and manage your notes easily.</p>
        <div className="mt-6 flex gap-4 justify-center">
          <Link href="/createNote">
            <Button className={'cursor-pointer'}>Create Note</Button>
          </Link>
          <Link href="/viewNote">
            <Button variant="secondary" className={'cursor-pointer'}>View All Notes</Button>
          </Link>
        </div>
      </div>

      {/* Recent Notes */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Recent Notes</h2>
      {loading ? (
        <p>Loading your notes...</p>
      ) : error ? (
        <p className="text-red-500">Error loading notes: {error.message}</p>
      ) : !data?.notes || data.notes.length === 0 ? (
        <p>No notes found. Create your first note!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.notes.slice(0, 3).map((note) => (
            <Card key={note.id} className="h-48">
              <CardHeader>
                <CardTitle className="truncate">{note.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 line-clamp-3">{note.content}</p>
                <Link href={`/viewNote/${note.id}`}>
                  <Button className="mt-4 cursor-pointer" size="sm">
                    View Detail
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}