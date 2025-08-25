import Cookies from 'Cookies';

export default async function login(req, res) {
  try {
    if (req.method === 'POST') {
      // console.log('it was a post method');
      // console.log(req);

      const cookies = Cookies(req, res);
      const cookie = cookies.get('userSession');
      // validate
      if (cookie) {
        cookies.set('userSession', '', { expires: Date.now() });
        res.status(200);
        res.json({ message: 'ok' });
      } else {
        res.status(400);
        res.json({ message: 'Invalid Cookie Format' });
      }
    } else {
      res.status(401);
      res.json({ message: 'Not Authorized' });
    }
    res.status(406);
    res.json({ message: 'Bad Method' });
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: 'error occured' });
  }
}
