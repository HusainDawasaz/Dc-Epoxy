'use client';

import React, { createContext, useContext } from 'react';

const ContentContext = createContext(null);

export function ContentProvider({ initialContent, children }) {
  return (
    <ContentContext.Provider value={initialContent || null}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContentContext() {
  return useContext(ContentContext);
}
