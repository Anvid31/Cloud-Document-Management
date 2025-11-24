import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DocumentList from './components/DocumentList';
import OAuthCallback from './pages/OAuthCallback';
import { ThemeProvider } from './contexts/ThemeContext';

const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <Switch>
          <Route path="/" exact component={Login} />
          <Route path="/login" component={Login} />
          <Route path="/oauth-callback" component={OAuthCallback} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/documents" component={DocumentList} />
        </Switch>
      </Router>
    </ThemeProvider>
  );
};

export default App;