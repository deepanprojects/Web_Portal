import React from 'react';
import { SemesterResultsRepository } from '@/lib/repositories';
import ResultsClient from './results-client';

export const dynamic = 'force-dynamic';

export default async function ResultsPage() {
  const results = await SemesterResultsRepository.getResults({});

  return (
    <div className="space-y-6">
      <ResultsClient initialResults={results} />
    </div>
  );
}
