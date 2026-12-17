"use client";

import { useEffect, useRef, useState } from "react";

type Meetup = {
  id: string;
  title: string;
  category: string;
  schedule: string;
  place: string;
  description: string;
  supplies: string[];
};

const meetups: Meetup[] = [
  {
    id: "meetup-run-001",
    title: "주말 러닝 모임",
    category: "운동",
    schedule: "토요일 09:00",
    place: "시민공원 정문",
    description: "함께 30분 동안 가볍게 달리는 모임",
    supplies: ["운동화", "물"],
  },
  {
    id: "meetup-study-002",
    title: "웹 개발 스터디",
    category: "스터디",
    schedule: "일요일 14:00",
    place: "학습실 201호",
    description: "공부한 내용을 공유하고 함께 실습하는 모임",
    supplies: ["노트북", "충전기"],
  },
  {
    id: "meetup-book-003",
    title: "책 읽는 저녁",
    category: "취미",
    schedule: "금요일 19:00",
    place: "작은도서관",
    description: "읽고 있는 책을 소개하고 이야기하는 모임",
    supplies: ["읽고 있는 책"],
  },
];

const ALL_CATEGORY = "전체";

// 모임 데이터에 있는 분류를 처음 나온 순서대로 모은다.
// 새 분류의 모임이 추가되면 버튼도 자동으로 생긴다.
const categories = [
  ALL_CATEGORY,
  ...Array.from(new Set(meetups.map((meetup) => meetup.category))),
];

// 분류와 제목 검색어를 모두 만족하는 모임만 고른다. 원본 배열은 바꾸지 않는다.
function filterMeetups(category: string, query: string): Meetup[] {
  const keyword = query.trim().toLowerCase();
  return meetups.filter(
    (meetup) =>
      (category === ALL_CATEGORY || meetup.category === category) &&
      (keyword === "" || meetup.title.toLowerCase().includes(keyword)),
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [query, setQuery] = useState("");
  // 관심 표시한 모임 ID. 메모리에만 두므로 새로고침하면 비워진다.
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(),
  );
  const detailRef = useRef<HTMLElement>(null);

  const visibleMeetups = filterMeetups(selectedCategory, query);

  // 화면에 보이지 않는 모임까지 포함하도록 원본 목록 기준으로 센다.
  const favoriteCount = meetups.filter((meetup) =>
    favoriteIds.has(meetup.id),
  ).length;

  const isFilterDefault = selectedCategory === ALL_CATEGORY && query === "";

  // 화면에 보이는 모임 안에서만 상세 대상을 찾는다.
  const selectedMeetup = visibleMeetups.find(
    (meetup) => meetup.id === selectedId,
  );

  // 분류나 검색어가 바뀔 때 호출한다.
  // 열려 있던 모임이 새 결과에 없으면 선택 자체를 지워서,
  // 나중에 조건을 되돌려도 상세가 저절로 다시 열리지 않게 한다.
  const applyFilters = (category: string, nextQuery: string) => {
    setSelectedCategory(category);
    setQuery(nextQuery);
    if (
      selectedId &&
      !filterMeetups(category, nextQuery).some(
        (meetup) => meetup.id === selectedId,
      )
    ) {
      setSelectedId(null);
    }
  };

  // 분류와 검색어만 처음 상태로 되돌린다. 관심과 열린 상세는 그대로 둔다.
  const resetFilters = () => applyFilters(ALL_CATEGORY, "");

  // 관심을 추가하거나 해제한다. 선택(상세)은 건드리지 않는다.
  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  useEffect(() => {
    if (selectedId && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      detailRef.current.focus({ preventScroll: true });
    }
  }, [selectedId]);

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="site-title">모임한칸</h1>
        <p className="site-subtitle">가까운 곳에서 함께하는 작은 모임</p>
      </header>

      <main className="content">
        <section aria-labelledby="list-heading">
          <h2 id="list-heading" className="section-title">
            모임 목록
          </h2>
          <div className="category-filter" role="group" aria-label="분류 선택">
            {categories.map((category) => {
              const isActive = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  className="chip"
                  onClick={() => applyFilters(category, query)}
                  aria-pressed={isActive}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <div className="search">
            <label htmlFor="meetup-search" className="search-label">
              모임 제목 검색
            </label>
            <input
              id="meetup-search"
              type="search"
              className="search-input"
              placeholder="예: 러닝"
              value={query}
              onChange={(event) =>
                applyFilters(selectedCategory, event.target.value)
              }
              autoComplete="off"
            />
          </div>
          <div className="filter-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={resetFilters}
              disabled={isFilterDefault}
            >
              조건 초기화
            </button>
          </div>
          <div className="summary-row">
            <p className="result-summary" aria-live="polite">
              {selectedCategory} · {visibleMeetups.length}개
            </p>
            <p className="favorite-summary" aria-live="polite">
              관심 모임 {favoriteCount}개
            </p>
          </div>
          {visibleMeetups.length === 0 ? (
            <p className="empty">검색 결과가 없습니다.</p>
          ) : (
            <ul className="card-list">
              {visibleMeetups.map((meetup) => {
                const isSelected = meetup.id === selectedId;
                const isFavorite = favoriteIds.has(meetup.id);
                return (
                  <li
                    key={meetup.id}
                    className={isSelected ? "card card-selected" : "card"}
                  >
                    <span className="badge">{meetup.category}</span>
                    <h3 className="card-title">{meetup.title}</h3>
                    <p className="card-meta">{meetup.schedule}</p>
                    {isSelected && (
                      <p className="card-selected-label">선택되었습니다</p>
                    )}
                    <div className="card-actions">
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => setSelectedId(meetup.id)}
                        aria-pressed={isSelected}
                      >
                        {isSelected ? "선택됨" : "상세 보기"}
                      </button>
                      <button
                        type="button"
                        className="button button-favorite"
                        onClick={() => toggleFavorite(meetup.id)}
                        aria-pressed={isFavorite}
                        aria-label={`${meetup.title} 관심 ${isFavorite ? "해제" : "추가"}`}
                      >
                        {isFavorite ? "★ 관심 해제" : "☆ 관심"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {selectedMeetup ? (
          <section
            ref={detailRef}
            className="detail"
            aria-labelledby="detail-heading"
            tabIndex={-1}
          >
            <span className="badge">{selectedMeetup.category}</span>
            <h2 id="detail-heading" className="detail-title">
              {selectedMeetup.title}
            </h2>
            <dl className="detail-list">
              <div className="detail-row">
                <dt>일시</dt>
                <dd>{selectedMeetup.schedule}</dd>
              </div>
              <div className="detail-row">
                <dt>장소</dt>
                <dd>{selectedMeetup.place}</dd>
              </div>
              <div className="detail-row">
                <dt>소개</dt>
                <dd>{selectedMeetup.description}</dd>
              </div>
              <div className="detail-row">
                <dt>준비물</dt>
                <dd>{selectedMeetup.supplies.join(", ")}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setSelectedId(null)}
            >
              상세 닫기
            </button>
          </section>
        ) : (
          <p className="empty">모임을 선택하면 상세 정보가 여기에 표시됩니다.</p>
        )}
      </main>
    </div>
  );
}
