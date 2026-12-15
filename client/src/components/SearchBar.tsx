import { useState } from 'react';
import '../styles/SearchBar.css';

interface Props {
  onSearch: (keyword?: string, tags?: string[]) => void;
}

export default function SearchBar({ onSearch }: Props) {
  const [keyword, setKeyword] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTags, setShowTags] = useState(false);

  const availableTags = [
    'low-carb',
    'quick',
    'protein',
    'vegetable',
    'grilled',
    'baked',
    'chicken',
    'fish',
    'salad',
    'breakfast',
    'lunch',
    'dinner',
    'dessert',
    'gluten-free',
    'dairy-free',
  ];

  const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setKeyword(value);
    handleSearch(value, selectedTags);
  };

  const toggleTag = (tag: string) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    setSelectedTags(newTags);
    handleSearch(keyword, newTags);
  };

  const handleSearch = (key: string, tags: string[]) => {
    onSearch(
      key.trim() ? key : undefined,
      tags.length > 0 ? tags : undefined
    );
  };

  const handleClear = () => {
    setKeyword('');
    setSelectedTags([]);
    onSearch();
  };

  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Search recipes by name or ingredient..."
          className="search-input"
        />
        {keyword && (
          <button onClick={() => { setKeyword(''); handleSearch('', selectedTags); }} className="clear-btn">
            ✕
          </button>
        )}
      </div>

      <div className="filter-section">
        <button
          className="filter-btn"
          onClick={() => setShowTags(!showTags)}
        >
          🏷️ Filters {selectedTags.length > 0 && `(${selectedTags.length})`}
        </button>

        {showTags && (
          <div className="tags-filter">
            <div className="tags-list">
              {availableTags.map(tag => (
                <button
                  key={tag}
                  className={`tag-filter ${selectedTags.includes(tag) ? 'active' : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            {(keyword || selectedTags.length > 0) && (
              <button onClick={handleClear} className="btn-clear-all">
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
