import { useState } from 'react';
import { Pagination } from '@figma/my-make-file';

/** A mid-list page of a realistic ticket queue. Both controls are live. */
export function Default() {
  const [page, setPage] = useState(3);
  const [perPage, setPerPage] = useState(20);
  const totalItems = 247;
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <Pagination
        currentPage={page}
        totalPages={Math.ceil(totalItems / perPage)}
        itemsPerPage={perPage}
        totalItems={totalItems}
        onPageChange={setPage}
        onItemsPerPageChange={(n) => {
          setPerPage(n);
          setPage(1);
        }}
      />
    </div>
  );
}

/** First page — the previous control is at its boundary. */
export function FirstPage() {
  const [page, setPage] = useState(1);
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <Pagination
        currentPage={page}
        totalPages={13}
        itemsPerPage={20}
        totalItems={247}
        onPageChange={setPage}
        onItemsPerPageChange={() => {}}
      />
    </div>
  );
}

/** Enough pages to force the ellipsis in the page list. */
export function ManyPages() {
  const [page, setPage] = useState(24);
  return (
    <div style={{ padding: 24, background: '#ffffff' }}>
      <Pagination
        currentPage={page}
        totalPages={92}
        itemsPerPage={10}
        totalItems={916}
        onPageChange={setPage}
        onItemsPerPageChange={() => {}}
      />
    </div>
  );
}
