"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, ArrowRight, Loader2, Calendar, Search, FileText, Download, FileSpreadsheet } from "lucide-react";
import { apiFetch } from "@/lib/api"; 
import { downloadFile } from "@/lib/download"; // Importation de l'utilitaire

export default function StudentResultsPage() {
  const router = useRouter();
  const [attempts, setAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await apiFetch('/student/attempts', { method: 'GET' });
        if (response && response.success) {
          setAttempts(response.data);
        } else if (Array.isArray(response)) {
          setAttempts(response);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Unable to load your exams.");
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  const filteredAttempts = attempts.filter((attempt) => {
    const matchesSearch = attempt.exam?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const isPassed = attempt.score >= (attempt.exam?.passing_score || 10);
    
    if (statusFilter === "passed") return matchesSearch && isPassed;
    if (statusFilter === "failed") return matchesSearch && !isPassed;
    return matchesSearch;
  });

  const getScoreDetails = (score: number, total: number) => {
    if (!total) return { color: "bg-slate-100 text-slate-700", progress: "bg-slate-400", percent: 0 };
    const percentage = (score / total) * 100;
    if (percentage >= 70) return { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400", progress: "bg-emerald-500", percent: percentage };
    if (percentage >= 50) return { color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400", progress: "bg-yellow-500", percent: percentage };
    return { color: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400", progress: "bg-rose-500", percent: percentage };
  };

  // Fonctions de déclenchement d'export
  const handleExportExcel = async () => {
    setShowExportMenu(false);
    await downloadFile("/student/export/results/excel", "my_grade_report.xlsx");
  };

  const handleExportPdf = async () => {
    setShowExportMenu(false);
    await downloadFile("/student/export/results/pdf", "my_grade_report.pdf");
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto w-full animate-in fade-in duration-200 text-foreground font-sansZone relative">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 font-sans">
            <Award className="h-7 w-7 text-indigo-500 dark:text-indigo-400" />
            My Grades & Results
          </h1>
          <p className="text-sm text-muted-foreground">
            View your scores, detailed corrections, and leave feedback.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-start sm:items-center">
          
          {/* MENU DÉROULANT D'EXPORTATION */}
          <div className="relative w-full sm:w-auto">
            <Button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="w-full sm:w-auto flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
            >
              <Download className="h-4 w-4" /> Global Export
            </Button>
            
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-popover border border-border z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                <button onClick={handleExportExcel} className="w-full text-left px-4 py-2.5 text-sm hover:bg-accent flex items-center gap-2 text-foreground transition-colors cursor-pointer">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Excel (.xlsx)
                </button>
                <button onClick={handleExportPdf} className="w-full text-left px-4 py-2.5 text-sm hover:bg-accent flex items-center gap-2 text-foreground transition-colors border-t border-border/50 cursor-pointer">
                  <FileText className="h-4 w-4 text-rose-500" /> PDF Document
                </button>
              </div>
            )}
          </div>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
          >
            <option value="all">All results</option>
            <option value="passed">Passed exams</option>
            <option value="failed">Failed exams</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-shadow"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
        </div>
      ) : filteredAttempts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-xl bg-card">
          <Award className="h-12 w-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground text-center">No result found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttempts.map((attempt) => {
            const totalScore = attempt.exam?.total_score || 0;
            const scoreDetails = getScoreDetails(attempt.score, totalScore);

            return (
              <Card key={attempt.id} className="shadow-sm border-border bg-card hover:border-indigo-500/40 transition-all duration-300 hover:shadow-md group flex flex-col overflow-hidden font-sans">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex flex-wrap gap-1.5">
                      {attempt.exam?.level && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-secondary text-secondary-foreground uppercase tracking-wider">{attempt.exam.level}</span>
                      )}
                    </div>
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 ${scoreDetails.color}`}>
                      Score: {attempt.score} / {totalScore || "-"}
                    </span>
                  </div>

                  <CardTitle className="text-lg font-bold line-clamp-1 mt-2 font-sans tracking-tight">
                    {attempt.exam?.title || "Unknown Exam"}
                  </CardTitle>
                  
                  <CardDescription className="flex items-center gap-1.5 text-xs mt-1.5">
                    <Calendar className="h-3.5 w-3.5 opacity-70" />
                    {new Date(attempt.submitted_at).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })}
                  </CardDescription>

                  <div className="mt-4">
                    <p className="text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                      <FileText className="h-3 w-3" /> Detailed correction generated
                    </p>
                    <div className="w-full h-1.5 bg-secondary/60 rounded-full overflow-hidden">
                      <div className={`h-full ${scoreDetails.progress} transition-all duration-1000 ease-out`} style={{ width: `${Math.min(100, scoreDetails.percent)}%` }} />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0 mt-auto">
                  <Button 
                    onClick={() => router.push(`/student/attempts/${attempt.id}/results`)}
                    className="w-full mt-4 bg-background border border-input text-foreground hover:bg-accent hover:text-accent-foreground transition-all group-hover:border-indigo-500/30 cursor-pointer group/btn"
                    variant="outline"
                  >
                    View correction
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1.5" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}