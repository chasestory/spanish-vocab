import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GenderTag } from "../components/GenderTag.tsx";
import { useApp } from "../context.tsx";
import { CATEGORY_GROUPS, WORD_CATEGORIES, cachedCategories, categoryById, wordsInCategory } from "../lib/categories.ts";
import { searchMatch } from "../lib/deck.ts";
import { displayGloss } from "../lib/display.ts";
import { isLearned } from "../lib/srs.ts";

export function Categories() {
  const { corpus, cards } = useApp();
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return null;
    return corpus.words.filter((word) => searchMatch(q, word.lemma, word.gloss)).slice(0, 24);
  }, [query, corpus.words]);

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Categories</p>
        <h1>Find words by topic</h1>
        <p className="lede">Animals, places, food, and the rest of everyday Spanish. Each list uses the frequency deck.</p>
      </header>
      <input
        type="search"
        placeholder="Search a word or meaning"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        enterKeyHint="search"
      />
      {results ? (
        <div className="stack">
          {results.length === 0 && (
            <section className="panel"><h2>No matches</h2><p className="muted">Try the English, or drop the accent.</p></section>
          )}
          {results.map((word) => (
            <Link key={word.id} className="hit" to={`/word/${encodeURIComponent(word.id)}`}>
              <span className="rank">{word.rank}</span>
              <span><b>{word.lemma}</b><small>{displayGloss(word)}</small></span>
              <small>{cachedCategories(word)[0] ?? word.pos}</small>
            </Link>
          ))}
        </div>
      ) : (
        <>
          {CATEGORY_GROUPS.map((group) => (
            <section key={group} className="stack">
              <h2>{group}</h2>
              <div className="cat-grid">
                {WORD_CATEGORIES.filter((category) => category.group === group).map((category) => {
                  const items = wordsInCategory(corpus.words, category.id);
                  const known = items.filter((word) => isLearned(cards.get(word.id))).length;
                  return (
                    <Link key={category.id} className="cat-card" to={`/categories/${category.id}`}>
                      <b>{category.title}</b>
                      <small>{items.length} words · {known} learned</small>
                      <span>{category.blurb}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
          <section className="stack">
            <h2>Also here</h2>
            <Link className="pick" to="/words"><span><b>All words</b><small>The 5,000 most common lemmas</small></span><span>›</span></Link>
            <Link className="pick" to="/phrases"><span><b>Phrases</b><small>Short everyday lines</small></span><span>›</span></Link>
            <Link className="pick" to="/verbs"><span><b>Verbs</b><small>Every tense, on one page</small></span><span>›</span></Link>
            <Link className="pick" to="/grammar"><span><b>Grammar</b><small>Short lessons</small></span><span>›</span></Link>
            <Link className="pick" to="/themes"><span><b>Themes</b><small>Small handmade decks</small></span><span>›</span></Link>
            <Link className="pick" to="/saved"><span><b>My words</b><small>Starred, and the ones you miss</small></span><span>›</span></Link>
            <details className="mood panel">
              <summary>More practice</summary>
              <div className="stack" style={{ marginTop: 8 }}>
                <Link className="pick" to="/prepositions"><span><b>Verb + preposition</b></span><span>›</span></Link>
                <Link className="pick" to="/pronouns"><span><b>Pronouns</b></span><span>›</span></Link>
              </div>
            </details>
          </section>
        </>
      )}
    </div>
  );
}

export function CategoryDetail() {
  const { id = "" } = useParams();
  const category = categoryById(id);
  const { corpus, cards, setFilters, filters } = useApp();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(60);
  const items = useMemo(() => {
    if (!category) return [];
    return wordsInCategory(corpus.words, category.id).filter((word) => searchMatch(query, word.lemma, word.gloss));
  }, [category, corpus.words, query]);

  if (!category) {
    return <section className="panel"><h1>That category isn’t here.</h1><Link to="/categories">Categories</Link></section>;
  }

  const known = items.filter((word) => isLearned(cards.get(word.id))).length;

  return (
    <div className="page">
      <Link className="back" to="/categories">Categories</Link>
      <header>
        <p className="eyebrow">{category.group}</p>
        <h1>{category.title}</h1>
        <p className="lede">{category.blurb}. {items.length} words in this list · {known} learned.</p>
      </header>
      <Link
        className="btn primary huge"
        to="/study?start=1"
        onClick={() => setFilters({
          ...filters,
          sets: ["words"],
          source: "words",
          wordCategory: category.id,
          band: 5000,
          poses: [],
          irregularOnly: false,
          gender: "all",
          pool: "deck",
        })}
      >
        Study {category.title}
      </Link>
      <input
        type="search"
        placeholder={`Search ${category.title.toLowerCase()}`}
        value={query}
        onChange={(event) => { setQuery(event.target.value); setLimit(60); }}
      />
      {items.length === 0 ? (
        <section className="panel"><h2>No matches</h2><p className="muted">Clear the search to see the whole list.</p></section>
      ) : (
        <div className="stack">
          {items.slice(0, limit).map((word) => (
            <Link key={word.id} className="hit card-hit" to={`/word/${encodeURIComponent(word.id)}`}>
              <span className="rank">{word.rank}</span>
              <span>
                <b>{word.article && word.article !== "el/la" ? `${word.article} ${word.lemma}` : word.lemma}</b>
                <small>{displayGloss(word)}</small>
              </span>
              {word.pos === "noun" ? <GenderTag gender={word.gender} article={word.article} /> : <small>{word.pos}</small>}
            </Link>
          ))}
          {items.length > limit && (
            <button className="btn wide" type="button" onClick={() => setLimit((value) => value + 60)}>
              Show more · {items.length - limit} left
            </button>
          )}
        </div>
      )}
    </div>
  );
}
