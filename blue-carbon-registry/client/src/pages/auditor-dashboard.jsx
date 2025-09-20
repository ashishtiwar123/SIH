"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProjectCard } from "@/components/ui/project-card";
import { StatsCard } from "@/components/ui/stats-card";

import {
  Clock,
  CheckCircle,
  Award,
  Star,
  Tag,
  Bell,
  LogOut,
  FileText,
  CalendarPlus,
  Book,
} from "lucide-react";

export default function AuditorDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // 🔹 Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // 🔹 Stats Query
  const { data: stats } = useQuery({
    queryKey: ["/api/stats/auditor"],
    queryFn: async () => {
      return apiRequest("GET", "/api/stats/auditor");
    },
    enabled: isAuthenticated && user?.role === "auditor",
  });

  // 🔹 Projects Query
  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
    queryFn: async () => {
      return apiRequest("GET", "/api/projects");
    },
    enabled: isAuthenticated && user?.role === "auditor",
  });

  // 🔹 Project Update Mutation
  const updateProjectMutation = useMutation({
    mutationFn: async ({ projectId, status }) => {
      await apiRequest("PATCH", `/api/projects/${projectId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/auditor"] });
      toast({
        title: "Success",
        description: "Project status updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update project status",
        variant: "destructive",
      });
    },
  });

  const handleStartAudit = (projectId) => {
    updateProjectMutation.mutate({ projectId, status: "under_review" });
  };

  // 🔹 Logout
  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/logout");
      window.location.href = "/";
    } catch (err) {
      toast({
        title: "Logout Failed",
        description: "Could not log you out. Try again.",
        variant: "destructive",
      });
    }
  };

  // 🔹 Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "auditor") {
    return null;
  }

  return (
    <div className="min-h-screen bg-blue-50">
      {/* 🔹 Dashboard Header */}
     <div className="bg-[#44444E] border-b border-[#44444E] shadow-md">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-2xl font-bold text-white"
                data-testid="title-auditor-dashboard"
              >
                Auditor Dashboard
              </h1>
              <p className="text-blue-100" data-testid="text-auditor-name">
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName} - Marine Ecologist`
                  : user?.email || "Auditor"}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge
                className="bg-white text-blue-700 border border-blue-200"
                data-testid="badge-certified-auditor"
              >
                <Tag className="w-4 h-4 mr-1 text-blue-600" />
                Certified Auditor
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-blue-500"
                data-testid="button-notifications"
              >
                <Bell className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-white hover:bg-blue-500"
                data-testid="button-logout"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 🔹 Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            icon={<Clock className="text-blue-500" />}
            value={stats?.pendingReviews?.toString() ?? "0"}
            label="Pending Reviews"
            testId="stats-pending-reviews"
          />
          <StatsCard
            icon={<CheckCircle className="text-green-600" />}
            value={stats?.completedAudits?.toString() ?? "0"}
            label="Completed Audits"
            testId="stats-completed-audits"
          />
          <StatsCard
            icon={<Award className="text-blue-600" />}
            value="2.1M"
            label="Credits Verified"
            testId="stats-credits-verified"
          />
          <StatsCard
            icon={<Star className="text-yellow-500" />}
            value={stats?.averageRating?.toString() ?? "0"}
            label="Average Rating"
            testId="stats-average-rating"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* 🔹 Projects for Review */}
          <div className="xl:col-span-2">
            <Card
              className="border border-blue-200 shadow-sm bg-white"
              data-testid="card-projects-review"
            >
              <div className="p-6 border-b border-blue-200 bg-blue-50">
                <h2 className="text-xl font-semibold text-[#44444E]">
                  Projects Awaiting Review
                </h2>
              </div>
              <CardContent className="p-6 space-y-4">
                {projects && projects.length > 0 ? (
                  projects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onAction={() => handleStartAudit(project.id)}
                      actionLabel="Review"
                      actionLoading={updateProjectMutation.isPending}
                      showPriority
                    />
                  ))
                ) : (
                  <div
                    className="text-center py-8 text-blue-500"
                    data-testid="empty-projects"
                  >
                   <p className="text-[#44444E]">No projects pending review</p>

                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 🔹 Sidebar */}
          <div>
            {/* Recent Activity */}
            <Card className="border border-blue-200 shadow-sm mb-6 bg-white">
              <div className="p-6 border-b border-blue-200 bg-blue-50">
                <h2 className="text-xl font-semibold text-[#44444E]">
                  Recent Activity
                </h2>
              </div>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-blue-800 font-medium">
                      Project Approved
                    </p>
                    <p className="text-xs text-blue-500">
                      Kelp Forest Restoration - 2 hours ago
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-blue-800 font-medium">
                      Audit Report Submitted
                    </p>
                    <p className="text-xs text-blue-500">
                      Mangrove Conservation - 5 hours ago
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm text-blue-800 font-medium">
                      Revision Requested
                    </p>
                    <p className="text-xs text-blue-500">
                      Coral Reef Project - 1 day ago
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border border-blue-200 shadow-sm bg-white">
              <div className="p-6 border-b border-blue-200 bg-blue-50">
                <h2 className="text-xl font-semibold text-blue-700">
                  Quick Actions
                </h2>
              </div>
              <CardContent className="p-6 space-y-3">
                <Button className="w-full bg-blue-600 text-white hover:bg-blue-700">
                  <FileText className="w-4 h-4 mr-2" />
                  Create Audit Report
                </Button>
                <Button className="w-full bg-blue-500 text-white hover:bg-blue-600">
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  Schedule Site Visit
                </Button>
                <Button className="w-full border border-blue-300 text-blue-700 hover:bg-blue-50">
                  <Book className="w-4 h-4 mr-2" />
                  View Guidelines
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
