import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Leaf } from "lucide-react";
import { toNumber } from "@/lib/utils";

export function ProjectCard({ 
  project, 
  onAction, 
  actionLabel = "View", 
  actionLoading = false,
  showPriority = false 
}) {
  const getPriorityBadge = (priority) => {
    const priorityMap = {
      high: { label: "Priority", className: "bg-orange-500/10 text-orange-700" },
      standard: { label: "Standard", className: "bg-green-500/10 text-green-700" },
      low: { label: "Low Priority", className: "bg-blue-500/10 text-blue-700" },
    };
    
    return priorityMap[priority] || priorityMap.standard;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card 
      className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors"
      data-testid={`project-card-${project.id}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground mb-2" data-testid={`project-name-${project.id}`}>
            {project.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-3" data-testid={`project-organization-${project.id}`}>
            {project.submitter?.organizationName || project.submitter?.email || "Unknown Organization"}
          </p>
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-muted-foreground flex items-center" data-testid={`project-location-${project.id}`}>
              <MapPin className="w-4 h-4 mr-1" />
              {project.location}
            </span>
            <span className="text-muted-foreground flex items-center" data-testid={`project-date-${project.id}`}>
              <Calendar className="w-4 h-4 mr-1" />
              {formatDate(project.submissionDate)}
            </span>
            <span className="text-muted-foreground flex items-center" data-testid={`project-credits-${project.id}`}>
              <Leaf className="w-4 h-4 mr-1" />
              {toNumber(project.expectedCredits)?.toLocaleString()} tCO₂
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-4">
          {showPriority && project.priority && (
            <Badge 
              className={getPriorityBadge(project.priority).className}
              data-testid={`project-priority-${project.id}`}
            >
              {getPriorityBadge(project.priority).label}
            </Badge>
          )}
          {onAction && (
            <Button
              onClick={onAction}
              disabled={actionLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid={`project-action-${project.id}`}
            >
              {actionLoading ? "Loading..." : actionLabel}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
