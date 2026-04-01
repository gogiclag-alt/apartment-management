/// <reference types="vite/client" />

declare module '*.js' {
  const value: any;
  export default value;
}

declare module '*.jsx' {
  import React from 'react';
  const value: React.FC;
  export default value;
}