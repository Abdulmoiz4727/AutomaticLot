import React, { createContext } from 'react';
import { observer } from 'mobx-react';
import appStore from './AppStore';  // Update the path as needed

const AppContext = createContext(appStore);

const AppProvider = observer(({ children }) => {
  return (
    <AppContext.Provider value={appStore}>
      {children}
    </AppContext.Provider>
  );
});

export { AppContext, AppProvider };
