const asyncHandler = require('../middleware/asyncHandler');

describe('asyncHandler middleware', () => {
    it('should execute handler and send json on success', async () => {
        const req = {};
        const res = { json: jest.fn() };

        const handler = asyncHandler(async (req, res) => {
            res.json({ ok: true });
        });

        await handler(req, res);

        expect(res.json).toHaveBeenCalledWith({ ok: true });
    });

    it('should call next with error when handler rejects and next is provided', async () => {
        const req = {};
        const res = { json: jest.fn() };
        const next = jest.fn();

        const error = new Error('fail');
        const handler = asyncHandler(async () => {
            throw error;
        });

        await handler(req, res, next);

        expect(next).toHaveBeenCalledWith(error);
    });

    it('should send formatted error response when next is not provided', async () => {
        const req = {};
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        const handler = asyncHandler(async () => {
            const error = new Error('boom');
            error.statusCode = 418;
            throw error;
        });

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(418);
        expect(res.json).toHaveBeenCalledWith({ error: 'boom' });
    });
});