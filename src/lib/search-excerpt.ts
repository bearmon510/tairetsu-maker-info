export interface SearchHit {
  url: string;
  meta: { title: string };
  excerpt: string;
  content?: string;
}

// Pagefind sometimes marks just one character of a Japanese compound.
// Prefer a complete sentence with the literal phrase when the article has one.
export function searchExcerpt(hit: SearchHit, term: string): string {
  const query = term.trim().toLowerCase();
  if (query && hit.content) {
    const sentences = hit.content.split(/(?<=。)|\.\s+/).map((s) => s.trim());
    const sentence = sentences.find((s) => s.endsWith('。') && s.length <= 120 && s.toLowerCase().includes(query));
    if (sentence) {
      const index = sentence.toLowerCase().indexOf(query);
      const end = index + query.length;
      return sentence.slice(0, index) + '<mark>' + sentence.slice(index, end) + '</mark>' + sentence.slice(end);
    }
  }
  return hit.excerpt.replaceAll('</mark><mark>', '');
}
