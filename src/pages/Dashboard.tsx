import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LocationState {
  targetRole: string;
  currentSkills: string[];
}

interface SkillGap {
  missing: string[];
  existing: string[];
}

interface RoadmapPhase {
  phase: string;
  duration: string;
  skills: string[];
}

interface HackerNewsStory {
  id: number;
  title: string;
  url: string;
  score: number;
  time: number;
  type: string;
  by: string;
}

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const state = location.state as LocationState;

  const [skillGap, setSkillGap] = useState<SkillGap | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapPhase[]>([]);
  const [news, setNews] = useState<HackerNewsStory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!state?.targetRole || !state?.currentSkills) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        const { data: gapData, error: gapError } = await supabase.functions.invoke("skill-gap", {
          body: {
            targetRole: state.targetRole,
            currentSkills: state.currentSkills,
          },
        });

        if (gapError) {
          console.error("Skill gap error:", gapError);
          throw gapError;
        }
        
        if (gapData?.error) {
          toast({
            title: "Role Not Found",
            description: gapData.error + ". Please try Frontend Developer, Backend Developer, Data Analyst, or Full Stack Developer.",
            variant: "destructive",
          });
          navigate("/");
          return;
        }
        
        setSkillGap(gapData);

        // Fetch roadmap
        const { data: roadmapData, error: roadmapError } = await supabase.functions.invoke("roadmap", {
          body: {
            targetRole: state.targetRole,
          },
        });

        if (roadmapError) {
          console.error("Roadmap error:", roadmapError);
          throw roadmapError;
        }
        
        if (roadmapData?.error) {
          toast({
            title: "Role Not Found",
            description: roadmapData.error,
            variant: "destructive",
          });
          navigate("/");
          return;
        }
        
        setRoadmap(roadmapData);

        // Fetch HackerNews stories
        const topStoriesRes = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json");
        const topStories = await topStoriesRes.json();
        
        const storyPromises = topStories.slice(0, 5).map(async (id: number) => {
          const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
          return res.json();
        });
        
        const stories = await Promise.all(storyPromises);
        setNews(stories);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load career analysis. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [state, navigate, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Analyzing your career path...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Career Analysis Results</h1>
            <p className="text-muted-foreground">Target Role: {state.targetRole}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Skill Gap */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Circle className="h-5 w-5 text-primary" />
                Skill Gap Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2 text-success">Your Existing Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {skillGap?.existing.map((skill) => (
                    <Badge key={skill} variant="default" className="bg-success">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2 text-warning">Skills to Learn</h3>
                <div className="flex flex-wrap gap-2">
                  {skillGap?.missing.map((skill) => (
                    <Badge key={skill} variant="secondary" className="bg-warning text-warning-foreground">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Career Roadmap */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Career Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {roadmap.map((phase, idx) => (
                <div key={idx} className="border-l-2 border-primary pl-4 pb-4">
                  <h3 className="font-semibold text-primary">{phase.phase}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{phase.duration}</p>
                  <ul className="space-y-1">
                    {phase.skills.map((skill, skillIdx) => (
                      <li key={skillIdx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* HackerNews Stories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="h-5 w-5 text-primary" />
              Latest Tech News
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {news.map((story) => (
                <div key={story.id} className="border-b pb-4 last:border-0">
                  <a
                    href={story.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:text-primary transition-colors"
                  >
                    {story.title}
                  </a>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                    <span>Score: {story.score}</span>
                    <span>•</span>
                    <span>By: {story.by}</span>
                    <span>•</span>
                    <span>Type: {story.type}</span>
                    <span>•</span>
                    <span>{new Date(story.time * 1000).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
