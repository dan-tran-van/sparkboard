import { GithubLogo } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { GITHUB_REPO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

type GitHubLinkProps = {
  variant?: "icon" | "text";
  className?: string;
};

export function GitHubLink({ variant = "icon", className }: GitHubLinkProps) {
  if (variant === "text") {
    return (
      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
          className,
        )}
        aria-label="View Sparkboard on GitHub"
      >
        <GithubLogo className="size-4" />
        View source on GitHub
      </a>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon-sm"
      className={className}
      asChild
    >
      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View Sparkboard on GitHub"
      >
        <GithubLogo className="size-4" />
      </a>
    </Button>
  );
}
