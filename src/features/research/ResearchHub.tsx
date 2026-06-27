import React, { useState, useEffect } from "react";
import { researchAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  BookOpen,
  Plus,
  Tag,
  Search,
  User,
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  FileText
} from "lucide-react";

interface Article {
  id: number;
  title: string;
  abstract: string;
  content: string;
  tags: string;
  published_at: string;
  author: {
    id: number;
    full_name: string;
    role: string;
  };
}

export const ResearchHub: React.FC = () => {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Tag filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Form Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  const loadArticles = async () => {
    setLoading(true);
    try {
      const data = await researchAPI.getArticles();
      setArticles(data);
    } catch (err) {
      setError("Failed to fetch research articles library.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleOpenAdd = () => {
    setTitle("");
    setAbstract("");
    setContent("");
    setTags("");
    setError("");
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await researchAPI.publishArticle({
        title,
        abstract,
        content,
        tags
      });
      setShowAddModal(false);
      loadArticles();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error publishing article.");
    }
  };

  // Extract unique tags across all articles to display as filter badges!
  const getUniqueTags = () => {
    const allTags = new Set<string>();
    articles.forEach((a) => {
      if (a.tags) {
        a.tags.split(",").forEach((t) => {
          const clean = t.trim().toLowerCase();
          if (clean) allTags.add(clean);
        });
      }
    });
    return Array.from(allTags);
  };

  const uniqueTags = getUniqueTags();

  // Filtering logic
  const filteredArticles = articles.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.abstract && a.abstract.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag =
      !selectedTag ||
      (a.tags &&
        a.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .includes(selectedTag));

    return matchesSearch && matchesTag;
  });

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Indexing research bulletins...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Research & Outbreaks</h2>
          <p className="text-xs text-muted-foreground">
            Browse scientific guidelines, vector control procedures, and submit regional outbreak updates
          </p>
        </div>
        {user?.role !== "Farmer" && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95 transition-colors"
          >
            <Plus className="h-4 w-4" /> Publish Alert / Article
          </button>
        )}
      </div>

      {/* Search & Tag Filter layout */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex items-center flex-1 max-w-md">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search publications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-4 text-xs font-semibold text-foreground focus:outline-none focus:border-primary"
          />
        </div>

        {/* Tags badges list */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold text-muted-foreground uppercase mr-1">Filter Tags:</span>
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
              !selectedTag
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            All
          </button>
          {uniqueTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors capitalize ${
                selectedTag === tag
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Main Articles List */}
      <div className="grid gap-6 md:grid-cols-2">
        {filteredArticles.map((art) => {
          const isOutbreak = art.tags?.toLowerCase().includes("outbreak") || art.title.toLowerCase().includes("outbreak");

          return (
            <div
              key={art.id}
              className={`rounded-xl border bg-card p-5.5 shadow-premium flex flex-col justify-between hover:border-muted-foreground/30 transition-colors ${
                isOutbreak ? "border-destructive/30 ring-1 ring-destructive/5" : "border-border"
              }`}
            >
              <div className="space-y-3">
                {/* Meta details */}
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-primary" />
                    Authored by: <b className="text-foreground">{art.author.full_name}</b>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(art.published_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-sm font-extrabold text-foreground leading-snug flex items-start gap-2">
                  {isOutbreak && (
                    <AlertTriangle className="h-4.5 w-4.5 text-destructive shrink-0 mt-0.5" />
                  )}
                  {art.title}
                </h3>

                {/* Abstract / content */}
                {art.abstract && (
                  <p className="text-xs font-semibold text-muted-foreground italic line-clamp-2">
                    {art.abstract}
                  </p>
                )}
                
                <p className="text-xs text-foreground/80 leading-relaxed line-clamp-4">
                  {art.content}
                </p>
              </div>

              {/* Tags and footer */}
              <div className="border-t border-border pt-4 flex items-center justify-between mt-4">
                <div className="flex flex-wrap gap-1">
                  {art.tags?.split(",").map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded bg-muted/65 text-[9px] font-bold text-muted-foreground flex items-center gap-0.5 capitalize"
                    >
                      <Tag className="h-2.5 w-2.5" /> {t.trim()}
                    </span>
                  ))}
                </div>

                <span className="text-[10px] font-bold text-primary hover:underline cursor-pointer flex items-center gap-0.5">
                  Read full guidelines <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          );
        })}

        {filteredArticles.length === 0 && (
          <div className="col-span-2 rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            <BookOpen className="mx-auto h-12 w-12 stroke-[1] mb-2.5" />
            <h3 className="text-md font-bold text-foreground">No scientific papers found</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Clear your active search queries or tags parameters to reload library.
            </p>
          </div>
        )}
      </div>

      {/* CREATE ARTICLE DIALOG MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-md font-bold text-foreground mb-1">Publish Alert / Article</h3>
            <p className="text-xs text-muted-foreground mb-4">Draft scientific advisories or log crop pathogen outbreaks</p>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-destructive/10 p-2.5 text-xs font-semibold text-destructive border border-destructive/20">
                  {error}
                </div>
              )}

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Article / Bulletin Title</label>
                <input
                  type="text"
                  required
                  placeholder="Cassava Mosaic Outbreak detected in Akure region, Nigeria"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Abstract */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Brief Abstract</label>
                <input
                  type="text"
                  placeholder="Whitefly vector count rising by +12% under warm humidity averages."
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Content body */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Article Content Body</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Write full research details and vector sanitation protocols here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none font-sans"
                />
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="outbreak, cassava, vector, nigeria"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95"
                >
                  Publish Bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ResearchHub;
