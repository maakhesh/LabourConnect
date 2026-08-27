import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { api } from '../services/api';
import { AIAssessmentResult } from '../types';

export const AIAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { draft, setAIAssessment } = useBooking();

  const [isLoading, setIsLoading] = useState(true);
  const [assessment, setLocalAssessment] = useState<AIAssessmentResult | null>(draft.aiAssessment);
  const [isEditing, setIsEditing] = useState(false);
  const [editedIssue, setEditedIssue] = useState('');
  const [editedComplexity, setEditedComplexity] = useState<'Low' | 'Medium' | 'High'>('Medium');

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    api
      .assessProblem(
        draft.service?.name || 'Plumbing',
        draft.problemDescription || 'Continuous pipe leak',
        draft.photos
      )
      .then((res) => {
        if (isMounted) {
          setLocalAssessment(res.assessment);
          setAIAssessment(res.assessment);
          setEditedIssue(res.assessment.identified_issue);
          setEditedComplexity(res.assessment.complexity);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn('AI assessment API error, using default assessment:', err);
        if (isMounted) {
          const fallback: AIAssessmentResult = {
            identified_issue: 'Pipe leakage / drainage blockage',
            complexity: 'Medium',
            complexity_desc: 'Requires standard professional tools, part replacement likely.',
            recommended_expert: 'Professional Plumber',
            risk_factors: ['Water Damage Risk', 'Indoor Plumbing'],
            analysis_time: '0.8s',
          };
          setLocalAssessment(fallback);
          setAIAssessment(fallback);
          setEditedIssue(fallback.identified_issue);
          setEditedComplexity(fallback.complexity);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleProceed = () => {
    if (assessment) {
      const updated: AIAssessmentResult = {
        ...assessment,
        identified_issue: editedIssue || assessment.identified_issue,
        complexity: editedComplexity,
      };
      setAIAssessment(updated);
    }
    navigate(`/workers?serviceId=${draft.service?.id || 'plumbing'}`);
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Minimal Header */}
      <header className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 bg-surface z-50 border-b border-surface-container-high shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center text-on-primary font-bold">
            <span className="material-symbols-outlined text-[16px]">smart_toy</span>
          </div>
          <span className="font-h3 text-h3 font-extrabold text-primary tracking-tight">
            LabourConnect
          </span>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 font-label-md text-label-md"
        >
          <span>Cancel</span>
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </header>

      {/* Main Canvas */}
      <main className="flex-grow flex items-center justify-center p-margin-mobile md:p-margin-desktop w-full relative overflow-hidden">
        {/* Ambient Background Glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-fixed opacity-30 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary-fixed opacity-30 blur-3xl rounded-full pointer-events-none" />

        <div className="w-full max-w-2xl flex flex-col gap-lg relative z-10 animate-fade-in-up my-auto py-md">
          {/* Header & Status */}
          <div className="flex flex-col items-center text-center gap-md">
            <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-container-low shadow-sm border border-surface-container-high mb-sm">
              <div className="absolute inset-0 rounded-full bg-primary-fixed-dim blur-md opacity-50 animate-pulse" />
              <span
                className="material-symbols-outlined text-primary text-[34px] relative z-10"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                neurology
              </span>
            </div>

            <div>
              <h1 className="font-h2 text-h2 text-on-surface tracking-tight">AI-Assisted Assessment</h1>
              <div className="flex items-center justify-center gap-xs mt-sm text-primary font-label-md text-label-md">
                {isLoading ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                    <span>Analyzing problem details with Gemini AI...</span>
                  </>
                ) : (
                  <>
                    <span
                      className="material-symbols-outlined text-[18px] text-[#16a34a]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                    <span className="text-on-surface-variant font-medium">
                      Analysis complete in {assessment?.analysis_time || '0.8s'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-md">
              <div className="h-36 bg-surface-container-low rounded-xl animate-pulse border border-surface-container-high" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                <div className="h-28 bg-surface-container-low rounded-xl animate-pulse border border-surface-container-high" />
                <div className="h-28 bg-surface-container-low rounded-xl animate-pulse border border-surface-container-high" />
              </div>
            </div>
          ) : (
            <>
              {/* Bento Grid Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                {/* Main Card: Issue Identified */}
                <div className="md:col-span-2 bg-surface rounded-xl p-lg shadow-sm border border-surface-container-high relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-primary-fixed to-transparent opacity-20 rounded-bl-full translate-x-1/4 -translate-y-1/4" />
                  <div className="flex items-start gap-md relative z-10">
                    <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center shrink-0 border border-error/10 text-on-error-container">
                      <span className="material-symbols-outlined text-[24px]">plumbing</span>
                    </div>
                    <div className="flex-grow">
                      <div className="flex items-center justify-between mb-xs">
                        <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                          Identified Issue
                        </h3>
                        <button
                          type="button"
                          onClick={() => setIsEditing(!isEditing)}
                          className="text-primary text-xs font-bold hover:underline"
                        >
                          {isEditing ? 'Done Editing' : 'Edit Issue'}
                        </button>
                      </div>

                      {isEditing ? (
                        <input
                          type="text"
                          value={editedIssue}
                          onChange={(e) => setEditedIssue(e.target.value)}
                          className="w-full p-2 bg-surface-container-low border border-primary rounded-lg font-h4 text-h4 text-on-surface"
                        />
                      ) : (
                        <p className="font-h3 text-h3 text-on-surface font-bold">
                          {editedIssue || assessment?.identified_issue}
                        </p>
                      )}

                      <div className="mt-sm pt-sm border-t border-surface-container flex flex-wrap gap-xs">
                        {assessment?.risk_factors?.map((risk, i) => (
                          <span
                            key={i}
                            className="px-sm py-xs bg-surface-container-low text-on-surface-variant font-caption text-caption rounded-md border border-surface-container-high"
                          >
                            {risk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Complexity Card */}
                <div className="bg-surface rounded-xl p-lg shadow-sm border border-surface-container-high flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-md">
                      Complexity
                    </h3>
                    <div className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md border border-secondary-fixed-dim shadow-sm">
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        warning
                      </span>
                      <span>{editedComplexity || assessment?.complexity}</span>
                    </div>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-md">
                    {assessment?.complexity_desc}
                  </p>
                </div>

                {/* Recommended Expert Card */}
                <div className="bg-surface rounded-xl p-lg shadow-sm border border-surface-container-high flex flex-col justify-between hover:shadow-md transition-shadow">
                  <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-md">
                    Recommended Expert
                  </h3>
                  <div className="flex items-center gap-md">
                    <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 border border-primary/20">
                      <span
                        className="material-symbols-outlined text-[24px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        engineering
                      </span>
                    </div>
                    <div>
                      <p className="font-h4 text-h4 text-on-surface font-bold">
                        {assessment?.recommended_expert}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Verified Specialists Available Nearby
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-surface-container-low rounded-lg p-md border border-surface-container flex items-start gap-sm">
                <span className="material-symbols-outlined text-outline text-[20px] shrink-0 mt-xs">
                  info
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  This is an AI-assisted assessment based on your inputs and is not a guaranteed diagnosis. The final scope and pricing will be confirmed by the professional upon physical on-site inspection.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-md mt-sm pt-sm">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-full sm:w-auto px-xl py-md rounded-xl border-[1.5px] border-primary text-primary font-label-md text-label-md hover:bg-surface-container-low transition-colors duration-200"
                >
                  Edit Problem Input
                </button>
                <button
                  type="button"
                  onClick={handleProceed}
                  className="w-full sm:w-auto px-xl py-md rounded-xl bg-secondary-container hover:bg-secondary text-on-primary font-label-md text-label-md font-bold transition-all duration-200 flex items-center justify-center gap-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                >
                  <span>Find Matching Workers</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
