using System.Net;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Domain.Exceptions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.API.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception while processing {Method} {Path}", context.Request.Method, context.Request.Path);
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/problem+json";

        var problemDetails = exception switch
        {
            ValidationException valEx => new ValidationProblemDetails(valEx.Errors)
            {
                Status = (int)HttpStatusCode.BadRequest,
                Title = "Validation Error",
                Detail = "One or more validation errors occurred.",
                Instance = context.Request.Path
            },
            NotFoundException notFoundEx => CreateProblem(
                HttpStatusCode.NotFound, "Resource Not Found", notFoundEx.Message, context.Request.Path),
            ConflictException conflictEx => CreateProblem(
                HttpStatusCode.Conflict, "Conflict", conflictEx.Message, context.Request.Path),
            BadRequestException or DomainException => CreateProblem(
                HttpStatusCode.BadRequest, "Bad Request", exception.Message, context.Request.Path),
            UnauthorizedException or UnauthorizedAccessException => CreateProblem(
                HttpStatusCode.Unauthorized, "Unauthorized",
                exception is UnauthorizedException ? exception.Message : "You are not authorized to access this resource.",
                context.Request.Path),
            DbUpdateConcurrencyException => CreateProblem(
                HttpStatusCode.Conflict, "Concurrency Conflict",
                "The record was modified by another operation. Please reload and try again.",
                context.Request.Path),
            _ => CreateProblem(
                HttpStatusCode.InternalServerError,
                "Internal Server Error",
                _environment.IsDevelopment()
                    ? (exception.InnerException != null ? $"{exception.Message} -> {exception.InnerException.Message}" : exception.Message)
                    : "An unexpected error occurred while processing your request.",
                context.Request.Path)
        };

        context.Response.StatusCode = problemDetails.Status ?? (int)HttpStatusCode.InternalServerError;
        await context.Response.WriteAsJsonAsync(problemDetails);
    }

    private static ProblemDetails CreateProblem(HttpStatusCode statusCode, string title, string detail, string instance) => new()
    {
        Status = (int)statusCode,
        Title = title,
        Detail = detail,
        Instance = instance
    };
}
